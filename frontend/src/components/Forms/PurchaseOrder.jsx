import React, { useMemo, useCallback, useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useApi, useForm } from "../../hooks";
import { FormSchema } from "../../schema";
import { AutocompleteInput, TextInput, PurchaseOrderSalesModal, MultipleAutoComplete } from "../../components";
import { showToast, UtilsService } from "../../services";

export default function PurchaseOrder({ initialValue, handleSubmit, isEdit }) {

  const defaultOrderLine = {
    product_id: null,
    taxes_id: null,
    quantity: null,
    price_unit: null,
    container_qty: null,
    product_uom_id: null,
    uom_name: "",
    container_qty_uom_id: null,
    name: "",
  };
  const defaultAgentRow = {
    agent_id: null,
    agent_com: 2,
    agent_type: ''
  }


  const user = UtilsService.getParsedLocalStorage('user');
  initialValue.agents = (initialValue?.agents || []).length === 0 ? [defaultAgentRow] : initialValue.agents;
  const { values, errors, isFormValid, handleMatChange, handleChange, updateField } = useForm({ company_id: user?.company_id, ...initialValue }, FormSchema.purchase_order);
  const supplier = useSelector(state => state.supplier);
  const paymentTerms = useSelector(state => state.paymentTerms);
  const products = useSelector(state => state.products);
  const uom = useSelector(state => state.uom);
  const currency = useSelector(state => state.currency);
  const tax = useSelector(state => state.tax);
  const bank = useSelector(state => state.bank);
  const packingMaster = useSelector(state => state.packingMaster);
  const agent = useSelector(state => state.agent);

  const [banks, setBank] = useState([]);
  const [modal, setModal] = useState({ show: false });
  const apiService = useApi();

  useEffect(() => {
    if (isEdit || initialValue.is_linked) {
      updateField(initialValue)
    }
  }, [isEdit, initialValue])

  const handleFormSubmit = useCallback(async (e) => {
    e.preventDefault();

    if (await isFormValid()) {
      let formData = values;
      formData.order_lines = formData.order_lines.map(i => {
        let updatedItem = {
          ...i,
          sale_order_lines: (values?.is_linked) ? [{ sale_order_line_id: isEdit ? values.product_ids.find(y => (y.id) === i.product_id).sale_order_line_id : values.order_lines.find(y => (y.product_id || y.id) === i.product_id).id, allocated_quantity: i.container_qty, is_linked: true }] : i.sale_order_lines.filter(x => x.allocated_quantity && x.mapped)
        };

        if (values?.is_linked) {
          delete updatedItem.purchase_order_lines;
        }
        return updatedItem;
      });

      // let totalConQty = formData.order_lines.reduce((a, b) => a + parseFloat(b.container_qty), 0)
      // if (Number.isInteger(totalConQty)) {
      handleSubmit(formData);
      // } else {
      //   showToast('Total container quantity must be a whole number','error');
      // }
    } else {
      showToast('Fill all the required fields', 'error');
    }
  }, [isFormValid, values]);

  const getSalesByProduct = async (id, date) => {
    try {
      let { sale_orders } = await apiService.getSalesByProductId({ shipment_date: date, company_id: user.company_id }, id);
      return sale_orders || [];
    } catch (error) {
      return [];
    }
  }

  const addAgent = useCallback(async (index) => {
    let row = values.agents[index];
    const allValid = Object.values(row).every(value => value !== null && value !== '' && value !== 0);
    if (allValid) {
      values.agents.push(defaultAgentRow);
      const updatedValues = { ...values };
      updateField(updatedValues);
    }

  }, [values]);

  const removeAgent = async (index) => {

    let updatedLines = [];
    if (index === 0 && values.agents.length === 1) {
      updatedLines[0] = defaultAgentRow;
    } else {
      updatedLines = values.agents.filter((_, i) => i !== index);
    }
    const updatedValues = { ...values, agents: updatedLines };
    updateField(updatedValues);

  };

  const handleAgentChange = (index, name, value) => {
    const updatedAgents = [...values.agents];
    updatedAgents[index][name] = value || null;
    values.agents = updatedAgents;
    updateField(values);
  }



  const loadBankDetails = useCallback(() => {
    const selectedBank = bank?.data?.find(item => item.id === values.bank_id);
    return (<>
      {selectedBank?.id && <table className="table border">
        <thead className="table border text-nowrap text-md-nowrap">
          <th>Acc No</th>
          <th>Bank Name</th>
          <th>IFSC</th>
        </thead>
        <tr>
          <td>{selectedBank.acc_num}</td>
          <td>{selectedBank.name}</td>
          <td>{selectedBank.ifsc_code}</td>
        </tr>
      </table>}
    </>);

  }, [bank, values.bank_id]);

  const loadVendorBankDetails = useCallback(() => {
    const selectedBank = banks?.find(item => item.id === values.vendor_bank);
    return (<>
      {selectedBank?.id && <table className="table border">
        <thead className="table border text-nowrap text-md-nowrap">
          <th>Acc No</th>
          <th>Bank Name</th>
          <th>IFSC</th>
        </thead>
        <tr>
          <td>{selectedBank.acc_number}</td>
          <td>{selectedBank.bank_name}</td>
          <td>{selectedBank.IFSC}</td>
        </tr>
      </table>}
    </>);

  }, [banks, values.vendor_bank]);

  const handleSelectionChange = async (index, name, value) => {
    const updatedLines = [...values.order_lines];
    updatedLines[index][name] = value || null;

    if (name === "product_id") {

      if (value) {
        const isLinked = values.is_linked;
        const line = updatedLines[index];
        /* if(isLinked){
           if(!(values.product_ids || []).find(i=>new Date(line.product_date) >= new Date(i.product_date) && i.id===value)){
             showToast('Selected Product shipment date should not exceeds the selected shipment date','warning');
             updatedLines[index]={...defaultOrderLine,product_date:line.product_date};
             values.order_lines = updatedLines;
             updateField(values);
             return ;
           }
         }*/

        if (isLinked) {
          let checkAvlQty = getAvailableContainerQty(value);
          if (checkAvlQty <= 0) {
            showToast('Selected product is fully linked.', 'warning');
            updatedLines[index] = { ...defaultOrderLine, product_date: line.product_date };
            values.order_lines = updatedLines;
            updateField(values);
            return;
          }
        }

        const selectedProduct = isLinked
          ? values.product_ids.find((product) => product.id === value)
          : products.data.find((product) => product.id === value);

        //const selectedProduct = products.data.find((product) => product.id === value);

        line.name = selectedProduct?.name || "";
        line.product_uom_id = selectedProduct
          ? isLinked
            ? selectedProduct.product_uom_id
            : selectedProduct.uom_id
          : null;
        line.uom_name = selectedProduct?.product_uom_name || selectedProduct?.uom_name || "";
        line.quantity = 1;
        line.price_unit = 1;
        line.container_qty = 1;
        line.container_qty_uom_id = null;
        //line.mapped = isLinked ? line.mapped : false;
        //line.sale_order_lines = isLinked ? [] : await getSalesByProduct(value, line.product_date);
        line.sale_order_lines = [];
        //line.sale_order_lines = await getSalesByProduct(value, line.product_date);
        if (isLinked) {
          line.temp_product_date = selectedProduct.product_date;
          line.product_date = selectedProduct.product_date;
        }
        updatedLines[index] = line;
      } else {
        updatedLines[index] = { ...defaultOrderLine, product_date: !values.is_linked ? updatedLines[index].product_date : null, id: updatedLines[index]?.id };
        //values.order_lines = updatedLines;
        // updateField(values);
      }

    } else if (name === "sale_order_lines") {
      updatedLines[index]["mapped"] = true;
    } else if (name === 'container_qty') {
      /*if (values.is_linked) {
        updatedLines[index] = { ...updatedLines[index], ...quantityTolarenceRange(index) }
        let avlContQty = getAvailableContainerQty(updatedLines[index]?.product_id);
        if (avlContQty < 0) {
          updatedLines[index]["container_qty"] = 0;
          updatedLines[index]["quantity"] = 0;
            showToast(`The entered container quantity - ${value} cannot exceed the available sales container quantity.`, 'warning');
        }
      }*/

      /*if (updatedLines[index]['temp_container_qty'] < value && !isEdit) {
        updatedLines[index]["container_qty"] = updatedLines[index]['temp_container_qty'];
        showToast(`The entered container quantity cannot exceed the available quantity of ${updatedLines[index]['temp_container_qty']}.`, 'warning');
      }*/

      /*if(updatedLines[index]?.sales_linked){
         let remainingQty=updatedLines[index].sale_order_lines[0]?.remaining_quantity ||0;
         let avlQty=parseFloat(updatedLines[index]['temp_container_qty'])+parseFloat(remainingQty);
        if(avlQty < value){
          showToast(`The entered container quantity must not exceed the remaining sales container quantity of ${avlQty}.`, 'warning');
          updatedLines[index]["container_qty"] = updatedLines[index]['temp_container_qty'];
        }
      }else{

       let totalAltQty=updatedLines[index].sale_order_lines?.reduce((a,b)=>a+parseFloat(b.allocated_quantity),0);
     
      if(totalAltQty > 0 && parseFloat(value) < totalAltQty){
        showToast(`The container quantity exceeds the allocated total of ${totalAltQty}. Please adjust the quantity accordingly.`, 'warning');
      }

      }*/

    } else if (name === 'quantity') {
      /* if (updatedLines[index]['temp_qty'] < value && !isEdit) {
         updatedLines[index]["quantity"] = updatedLines[index]['temp_qty'];
         showToast(`The entered quantity must not exceed the available quantity of ${updatedLines[index]['temp_qty']}.`, 'warning');
       }*/
      /*if (values.is_linked) {
        let { min, max } = quantityTolarenceRange(index);
        if (value < min || value > max) {
          showToast(`Entered Quantity -${value} must between ${min} and ${max} `, 'error');
        }
      }*/
    } else if (name === 'product_date') {
      if (!value && !updatedLines[index]?.id) {
        updatedLines[index] = defaultOrderLine
        // values.order_lines = updatedLines;
        // updateField(values);
      }
    }
    values.order_lines = updatedLines;
    updateField(values);
  };

  const handleFoucusChange = async (index, name, value) => {
    const updatedLines = [...values.order_lines];
    updatedLines[index][name] = value || null;

    if (name === 'container_qty') {
      if (values.is_linked) {
        updatedLines[index] = { ...updatedLines[index], ...quantityTolarenceRange(index) }
        let avlContQty = getAvailableContainerQty(updatedLines[index]?.product_id);
        if (avlContQty < 0) {
          updatedLines[index]["container_qty"] = 0;
          updatedLines[index]["quantity"] = 0;
          showToast(`The entered container quantity - ${value} cannot exceed the available sales container quantity.`, 'warning');
        }
      }

    } else if (name === 'quantity') {
      if (values.is_linked) {
        let { min, max, quantity } = quantityTolarenceRange(index);
        if (value < min || value > max) {
          updatedLines[index]["quantity"] = 0;
          showToast(`Entered Quantity - ${value} must between ${min} and ${max} `, 'error');
        }
      }
    }
    values.order_lines = updatedLines;
    updateField(values);
  };



  useEffect(() => {
    if (values.partner_id) {
      (async () => {
        try {
          let { bank_details } = await apiService.getBankListByVendorId(values.partner_id)
          setBank(bank_details || [])
        } catch (error) {
          setBank([])
        }
      })()
    }
  }, [values.partner_id]);

  const addRow = useCallback(async (e) => {
    e.preventDefault();
    if (await isFormValid()) {
      if (values.is_linked && values.product_ids?.map(i => getAvailableContainerQty(i.product_id || i.id)).every(x => x === 0)) {
        showToast('Purchases and Sales Products are Fully Connected', 'warning');
        return;
      }
      const updatedLines = Array.isArray(values.order_lines) ? [...values.order_lines, defaultOrderLine] : [defaultOrderLine];
      const updatedValues = { ...values, order_lines: updatedLines };
      updateField(updatedValues);
    } else {
      showToast('Fill all the required fields', 'error');
    }
  }, [isFormValid, updateField, values]);


  const removeRow = async (index) => {
    let updatedLines = [];
    if (index === 0 && values.order_lines.length === 1) {
      updatedLines[0] = defaultOrderLine;
    } else {
      updatedLines = values.order_lines.filter((_, i) => i !== index);
    }
    const updatedValues = { ...values, order_lines: updatedLines };
    updateField(updatedValues);
  };


  const getError = useCallback((index, field) => errors?.[`order_lines[${index}].${field}`] || null, [errors]);

  const addSalesModal = async (index, sales, quantity) => {

    let list = sales || [];
    let selectedProduct = values.order_lines[index];
    if (!selectedProduct.product_id) {
      showToast('Please select the Product', 'error');
      return;
    }
    if (!selectedProduct.product_date) {
      showToast('Please select the shipment date', 'error');
      return;
    }

    if (!selectedProduct.container_qty_uom_id) {
      showToast('Please select the Container UOM', 'error');
      return;
    }

    if (!selectedProduct.container_qty) {
      showToast('Please select the Container Qty', 'error');
      return;
    }

    if (!selectedProduct.quantity) {
      showToast('Please select the Quantity', 'error');
      return;
    }

    if (!values.packing_id) {
      showToast('Please select the Packing', 'error');
      return;
    }

    //if (isEdit && selectedProduct?.id) {
    let response = await getSalesByProduct(selectedProduct.product_id, selectedProduct.product_date);

    //const salesMap = new Map(sales.map(el => [el.sale_order_line_id, el.allocated_quantity]));
    // list = response.map(item => ({
    // ...item,
    //  allocated_quantity: salesMap.get(item.sale_order_line_id) ?? null
    //}));
    // list = (list ?? []).map(i => ({ ...i, tagged: true }));
    list = [...list, ...(response ?? [])];

    // }
    setModal({ show: true, list, index, quantity, packing_id: values.packing_id, container_qty_uom_id: selectedProduct.container_qty_uom_id, validationQty: Math.round(selectedProduct.quantity / selectedProduct.container_qty) || 0 });
  }

  const closeSalesModal = () => {
    setModal({ show: false });
  }

  const loadCurrency = useMemo(() => {
    if (!values.currency_id || !currency?.data?.length) return null;
    return currency.data.find(i => i.id === values.currency_id)?.symbol || null;
  }, [values.currency_id, currency?.data]);


  const getAvailableContainerQty = useCallback((id) => {

    let qty = values.product_ids?.find(i => i.id === id) || {};

    let container_qty = isEdit ? qty.state === 'linked' ? qty.container_qty : qty.remaining_quantity : qty.container_qty;
    return values.order_lines.filter(x => x.product_id === id).reduce((a, b) => a - parseFloat(b.container_qty || 0), container_qty || 0);

  }, [values.order_lines]);


  const quantityTolarenceRange = useCallback((index) => {
    let item = values.order_lines[index];
    let product = values.product_ids?.find(i => i.id === item.product_id) || {};

    let min = Math.round(product.quantity * (1 - product.tolerance_val / 100) / product.container_qty * item.container_qty) || 0;
    let max = Math.round(product.quantity * (1 + product.tolerance_val / 100) / product.container_qty * item.container_qty) || 0;
    let quantity = Math.round((product.quantity / product.container_qty) * item.container_qty || 0);

    return { min, max, quantity };

  }, [values.order_lines, values.product_ids])

  /* const getAvailableQty=useCallback((id)=>{
     let qty= values.product_ids?.find(i=>i.id===id);
     return values.order_lines.filter(x=>x.product_id===id).reduce((a,b)=>a-parseFloat(b.quantity || 0),qty?.quantity || 0);
    
 },[values.order_lines]);*/

  const updateSalesOrder = (index, list) => {
    handleSelectionChange(index, 'sale_order_lines', list);
  }

  const loadSupplierDetails = useCallback(() => {
    const selectedSupplier = supplier.data.find(item => item.id === values.partner_id);
    return (<>
      <span>
        {selectedSupplier
          ? [selectedSupplier.street, selectedSupplier.street2, selectedSupplier.city, selectedSupplier.country]
            .filter(Boolean)
            .join(", ")
          : null}
      </span>
    </>);

  }, [supplier.data, values.partner_id]);

  const renderProductRows = useMemo(() => {
    return values?.order_lines?.map((item, i) => (
      <tr key={i}>

        <td style={{ width: "200px" }}>
          <AutocompleteInput
            placeholder="Select Product"
            options={(products.data || []).filter(prod => {
              //return !values.product_ids || item.id ? values.product_ids?.map(i => i.id).includes(prod.id) :values.product_ids?.filter(i=>i.state !=='linked').some(i => (getAvailableContainerQty(i.id)) && i.id === prod.id);
              return !values.product_ids || values.product_ids?.map(i => i.id).includes(prod.id);
            })}
            name="short_name"
            value={item.product_id}
            readOnly={(values.is_linked && item.id)}
            onChange={(value) => handleSelectionChange(i, "product_id", value)}
            error={getError(i, 'product_id')}
          />
        </td>

        <td>
          <TextInput
            name="name"
            value={item.name}
            readOnly={values.is_linked && item.id}
            onChange={(event) => handleSelectionChange(i, "name", event.target.value)}
            error={getError(i, 'name')}
          />
        </td>

        <td>
          <TextInput
            type="number"
            name="quantity"
            //readOnly={item?.mapped}
            value={item.quantity || ''}
            onBlur={(event) => handleFoucusChange(i, "quantity", event.target.value)}
            onChange={(event) => handleSelectionChange(i, "quantity", event.target.value)}
            error={getError(i, 'quantity')}
          />
          {/*item.product_id && values.is_linked && <span className="text-success">Available Sales Qty - {getAvailableQty(item.product_id)}</span>*/}
          {values.is_linked && <span className="text-success">
            Quantity (Includes Tolerance) between {quantityTolarenceRange(i).min} and +{quantityTolarenceRange(i).max}
          </span>}
        </td>
        <td>
          <TextInput
            name="uom_name"
            value={item.uom_name || item.product_uom_name}
            readOnly={true}
          />
        </td>

        <td>
          <TextInput
            type="number"
            name="container_qty"
            //readOnly={item?.mapped}
            value={item.container_qty || ''}
            onBlur={(event) => handleFoucusChange(i, "container_qty", event.target.value)}
            onChange={(event) => handleSelectionChange(i, "container_qty", event.target.value)}
            error={getError(i, 'container_qty')}
          />
          {item.product_id && values.is_linked && <span className="text-success">Balance Container Qty - {getAvailableContainerQty(item.product_id)}</span>}
        </td>
        <td>
          <AutocompleteInput
            placeholder="Select Container UoM"
            options={uom.data}
            value={item.container_qty_uom_id}
            readOnly={values.is_linked && item.id}
            onChange={(value) => handleSelectionChange(i, "container_qty_uom_id", value)}
            error={getError(i, 'container_qty_uom_id')}
          />
        </td>
        <td>
          <TextInput
            type="number"
            name="price_unit"
            value={item.price_unit || ''}
            //readOnly={!!values.is_linked}
            onChange={(event) => handleSelectionChange(i, "price_unit", event.target.value)}
            error={getError(i, 'price_unit')}
          />
        </td>

        <td>
          <AutocompleteInput
            placeholder="Select Tax"
            options={tax.data}
            value={item.taxes_id}
            onChange={(value) => handleSelectionChange(i, "taxes_id", value)}
            error={getError(i, 'taxes_id')}
          />
        </td>
        {!values.is_linked && <td>
          <div className="custom-actions-table">
            <a className="btn btn-warning btn-sm rounded-11 me-2" title="Link Sales" onClick={() => addSalesModal(i, item.sale_order_lines, item.container_qty)}>
              <i className="fa fa-link" aria-hidden="true"></i>
            </a>
          </div>
        </td>}
        <td><span>{(item.quantity * item.price_unit * item.container_qty)?.toFixed(2) || 0}</span></td>

        {values.is_linked && <td>
          <div className="form-group">
            <input type="date" className="form-control" name="temp_product_date" disabled={true} value={item.temp_product_date || ''} />
          </div>
        </td>}


        <td>
          <div className="form-group">
            <input type="date" min={UtilsService.covertToISODate(new Date())} max={item.temp_product_date || null} className="form-control" name="product_date" value={item.product_date || ''} disabled={values.is_linked && !item.product_id && !item.id} onChange={(event) => handleSelectionChange(i, "product_date", event.target.value)} />
            <span className="mathelpertext">{getError(i, 'product_date')}</span>
          </div>
        </td>

        <td>

          <div className="custom-actions-table">
            {(values.order_lines.length - 1 === i) &&
              <a className="btn btn-success btn-sm rounded-11 me-2" title="Add" onClick={addRow}>
                <i className="fa fa-plus-circle" aria-hidden="true"></i>
              </a>}
            <a className="btn btn-danger btn-sm rounded-11" title="Remove" onClick={() => removeRow(i)}>
              <i className="fa fa-trash-o" aria-hidden="true"></i>
            </a>
          </div>

        </td>
        <td><span className={UtilsService.getBadgeClass(item.state)}>{item.state}</span></td>
      </tr>
    ));
  }, [values.order_lines, products.data, uom.data, handleSelectionChange, getError, addRow, removeRow]);

  const renderAgentRow = useMemo(() => {
    return values?.agents?.map((item, i) => (
      <tr key={i}>
        <td>
          <AutocompleteInput
            placeholder="Select Agent"
            options={agent.data}
            value={item.agent_id}
            onChange={(value) => handleAgentChange(i, "agent_id", value)}
          />
        </td>
        <td>
          <TextInput
            name="agent_com"
            type="number"
            value={item.agent_com || ''}
            onChange={(event) => handleAgentChange(i, "agent_com", event.target.value)}
          />
        </td>
        <td>

          <div>
            <div className="form-group">
              <select className="form-select" name="agent_type" value={item.agent_type}
                onChange={(event) => handleAgentChange(i, "agent_type", event.target.value)}>
                <option value='' disabled={true}>Select Commission Type</option>
                <option value={1}>% of invoice value</option>
                <option value={2}>amount per invoice quantity</option>
              </select>
            </div>
          </div>

        </td>
        <td>
          <div className="custom-actions-table">
            {(values.agents.length - 1 === i) &&
              <a className="btn btn-success btn-sm rounded-11 me-2" onClick={() => addAgent(i)}>
                <i className="fa fa-plus-circle" aria-hidden="true"></i>
              </a>}
            <a className="btn btn-danger btn-sm rounded-11" onClick={() => removeAgent(i)}>
              <i className="fa fa-trash-o" aria-hidden="true"></i>
            </a>
          </div>
        </td>
      </tr>
    ));
  }, [values.agents, addAgent, removeAgent, agent]);

  return (
    <>

      {modal.show && <PurchaseOrderSalesModal data={modal} closeModal={closeSalesModal} updateSalesList={updateSalesOrder} />}

      <form onSubmit={handleFormSubmit} autoComplete="off">
        <div className="row">
          <div className="col-12 col-lg-6">
            <label className="col-form-label form-label">Supplier</label>
            <AutocompleteInput
              placeholder="Select Vendor"
              options={supplier.data}
              value={values.partner_id}
              readOnly={!!isEdit}
              onChange={(value) => handleMatChange("partner_id", value)}
              error={errors.partner_id}
            />
            {loadSupplierDetails()}
          </div>

          <div className="col-12 col-lg-6">
            <label className="col-form-label form-label">Supplier Bank</label>
            <AutocompleteInput
              placeholder="Select Bank"
              options={banks}
              value={values.vendor_bank}
              readOnly={!!isEdit}
              onChange={(value) => handleMatChange("vendor_bank", value)}
              error={errors.vendor_bank}
            />
            {loadVendorBankDetails()}
          </div>

          <div className="col-12 col-lg-6">
            <label className="col-form-label form-label">Packing</label>
            <AutocompleteInput
              placeholder="Select Packing"
              options={packingMaster.data}
              value={values.packing_id}
              readOnly={!!isEdit || values.is_linked}
              onChange={(value) => handleMatChange("packing_id", value)}
              error={errors.packing_id}
            />
          </div>

          {/*<div className="col-12 col-lg-6">
            <label className="col-form-label form-label">Order Deadline</label>

            <div className="form-group">
              <input type="date" className="form-control" min={UtilsService.covertToISODate(new Date())} disabled={!!isEdit} name="date_order" value={values.date_order} onChange={handleChange} />
              {errors.date_order && <span className="mathelpertext">{errors.date_order}</span>}
            </div>
          </div>*/}

          <div className="col-12 col-lg-6">
            <label className="col-form-label form-label">Payment Terms</label>
            <AutocompleteInput
              placeholder="Select Payment Terms"
              options={paymentTerms.data}
              value={values.payment_term_id}
              readOnly={!!isEdit}
              onChange={(value) => handleMatChange("payment_term_id", value)}

            />
          </div>

          {/*<div className="col-12 col-lg-6">
            <label className="col-form-label form-label">Expected Delivery Arrival</label>
            <div className="form-group">
              <input type="date" min={UtilsService.covertToISODate(new Date())} max={values.date_order} disabled={!!isEdit || !values.date_order} className="form-control" name="exp_arrival" value={values.exp_arrival} onChange={handleChange} />
              {errors.exp_arrival && <span className="mathelpertext">{errors.exp_arrival}</span>}
            </div>
          </div>*/}


          {/*<div className="col-12 col-lg-6">
            <label className="col-form-label form-label">Consignee</label>
            <TextInput
              name="partner_ref"
              value={values.partner_ref}
              onChange={handleChange}
              readOnly={!!isEdit}
            />
          </div>*/}

          <div className="col-12 col-lg-6">
            <label className="col-form-label form-label">Currency</label>
            <AutocompleteInput
              placeholder="Select Currency"
              options={currency.data}
              value={values.currency_id}
              readOnly={!!isEdit}
              onChange={(value) => handleMatChange("currency_id", value)}
              error={errors.currency_id}
            />
          </div>
          <div className="col-12 col-lg-6">
            <label className="col-form-label form-label">Shroff Bank</label>
            <AutocompleteInput
              placeholder="Select Bank"
              options={bank.data}
              value={values.bank_id}
              readOnly={!!isEdit}
              onChange={(value) => handleMatChange("bank_id", value)}
              error={errors.bank_id}
            />
            {loadBankDetails()}
          </div>

        </div>

        <div className="my-2 row">
          <h3 style={{ fontSize: "16px", fontWeight: "bold" }}>Add Agent</h3>
          <div className="table-responsive custom-table-width">
            <table className="table table-bordered">
              <thead className="thead-light taxt-center">
                <tr>
                  <th>Agent Name</th>
                  <th >Agent Commission (%)</th>
                  <th >Commission Type</th>
                  <th >Action</th>
                </tr>
              </thead>
              <tbody>
                {renderAgentRow}
              </tbody>
            </table>
          </div>
        </div>

        <div className="my-2 row">
          <h3 style={{ fontSize: "16px", fontWeight: "bold" }}>Add Products
            &nbsp;&nbsp;{<i className="fa fa-plus-circle text-success" aria-hidden="true" onClick={addRow} ></i>}
          </h3>
          <div className="table-responsive custom-table-width">
            <table className="table table-bordered">
              <thead className="thead-light taxt-center">
                <tr>
                  <th className="tablewidth">Product</th>
                  <th className="tablewidth">Description</th>
                  <th className="tablewidth">Quantity</th>
                  <th className="tablewidth">UoM</th>
                  <th className="tablewidth">Container Qty</th>
                  <th className="tablewidth">Container UoM</th>
                  <th className="tablewidth">Unit Price</th>
                  <th className="tablewidth">Tax</th>
                  {!values.is_linked && <th className="tablewidth">Sales</th>}
                  <th className="tablewidth">Subtotal({loadCurrency})</th>
                  {values.is_linked && <th className="tablewidth">Sales Shipment Date</th>}
                  <th className="tablewidth">{values.is_linked ? 'Purchase' : ''} Shipment Date</th>
                  <th className="tablewidth">Action</th>
                  <th className="tablewidth">Status</th>
                </tr>
              </thead>
              <tbody>
                {renderProductRows}
              </tbody>
            </table>
          </div>
        </div>
        {<div className="submit-btn ms-auto d-flex justify-content-end">
          <button type="submit" className="btn btn-primary mt-1">Save</button>
        </div>}
      </form>
    </>
  )
}
