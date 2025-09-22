import React, { useMemo, useCallback, useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useApi, useForm } from "../../hooks";
import { FormSchema } from "../../schema";
import { AutocompleteInput, TextInput, SalesPurchaseOrderModal, CustomDateRangePicker } from "../../components";
import { showToast, UtilsService } from "../../services";


const gst_treatment = [
  { id: "composition", name: "Registered Business - Composition" },
  { id: "unregistered", name: "Unregistered Business" },
  { id: "consumer", name: "Consumer" },
  { id: "regular", name: "Registered Business - Regular" },
  { id: "overseas", name: "Overseas" },
  { id: "special_economic_zone", name: "Special Economic Zone" },
  { id: "deemed_export", name: "Deemed Export" },
  { id: "uin_holders", name: "UIN Holders" },
];


export default function SalesForm({ initialValue, handleSubmit, isEdit }) {

  const defaultOrderLine = {
    product_id: null,
    quantity: null,
    price_unit: null,
    container_qty: null,
    product_uom_id: null,
    product_date: null,
    uom_name: "",
    container_qty_uom_id: null,
    tolerance_val: 5,
    name: "",
  };

  const defaultAgentRow = {
    agent_id: null,
    agent_com: 2,
    agent_type: ''
  }


  const user = UtilsService.getParsedLocalStorage('user');
  initialValue.agents = (initialValue?.agents || []).length === 0 ? [defaultAgentRow] : initialValue.agents;
  const { values, errors, isFormValid, handleMatChange, handleChange, updateField } = useForm({ supplier_id: user?.company_id, ...initialValue }, FormSchema.sales);
  const supplier = useSelector(state => state.supplier);
  const buyer = useSelector(state => state.buyer);
  const currency = useSelector(state => state.currency);
  const paymentTerms = useSelector(state => state.paymentTerms);
  const portDischarge = useSelector(state => state.portDischarge);
  const portShipment = useSelector(state => state.portShipment);
  const shipmentTerms = useSelector(state => state.shipmentTerms);
  const products = useSelector(state => state.products);
  const uom = useSelector(state => state.uom);
  const bank = useSelector(state => state.bank);
  const packingMaster = useSelector(state => state.packingMaster);
  const agent = useSelector(state => state.agent);

  const [modal, setModal] = useState({ show: false });
  const apiService = useApi();


  useEffect(() => {
    if (isEdit) updateField(initialValue);

  }, [initialValue]);


  const loadBuyerDetails = useCallback(() => {
    const selectedBuyer = buyer.data.find(item => item.id === values.buyer_id);
    return (<>
      <span>
        {selectedBuyer
          ? [selectedBuyer.street, selectedBuyer.street2, selectedBuyer.city, selectedBuyer.country]
            .filter(Boolean)
            .join(", ")
          : null}
      </span>

      {selectedBuyer?.bank_id && <table className="table border">
        <thead className="table border">
          <th>Acc Holder Name</th>
          <th>Acc No</th>
          <th>Bank Name</th>
          <th>IFSC</th>
        </thead>
        <tr>
          <td>{selectedBuyer.account_holder_name}</td>
          <td>{selectedBuyer.acc_number}</td>
          <td>{selectedBuyer.bank_name}</td>
          <td>{selectedBuyer.IFSC}</td>
        </tr>
      </table>}
    </>);

  }, [buyer.data, values.buyer_id]);

  const loadBankDetails = useCallback(() => {
    const selectedBank = bank?.data?.find(item => item.id === values.bank_id);
    return (<>
      <span>
        {selectedBank
          ? [selectedBank.street, selectedBank.street1, selectedBank.city, selectedBank.country]
            .filter(Boolean)
            .join(", ")
          : null}
      </span>
      {selectedBank?.id && <table className="table border">
        <thead className="table border">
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

  const getPurchaseByProduct = async (id, date) => {
    try {
      let { sale_orders } = await apiService.getPurchaseByProductId({ company_id: user.company_id, shipment_date: date }, id);
      return sale_orders || [];
    } catch (error) {
      return [];
    }
  }

  const handleSelectionChange = async (index, name, value) => {
    const updatedLines = [...values.order_lines];
    updatedLines[index][name] = value || null;
    if (name === "product_id") {
      if (value) {
        const selectedProduct = products.data.find((product) => product.id === value);
        updatedLines[index]["name"] = selectedProduct ? selectedProduct.name : "";
        //updatedLines[index]["purchase_order_lines"] = value ? await getPurchaseByProduct(value, updatedLines[index]["product_date"]) : [];
        updatedLines[index]["purchase_order_lines"] = [];
        updatedLines[index]["product_uom_id"] = selectedProduct ? selectedProduct.uom_id : null;
        updatedLines[index]["uom_name"] = selectedProduct ? selectedProduct.uom_name : "";
        updatedLines[index]["quantity"] = 1;
        updatedLines[index]["price_unit"] = 1;
        updatedLines[index]["container_qty"] = 1;
        updatedLines[index]["available_qty"] = selectedProduct.available_qty || null;
        updatedLines[index]["container_qty_uom_id"] = null;
      } else {
        updatedLines[index] = { ...defaultOrderLine, product_date: updatedLines[index].product_date || null, id: updatedLines[index]?.id };
      }
    }
    else if (name === 'product_date') {
      if (!value) {
        updatedLines[index] = defaultOrderLine;
      }
    }
    else if (name === 'quantity') {
      // if (parseInt(value) > (updatedLines[index]["available_qty"] || 0)) {
      //   showToast('Enter Quantity exceeds the available quantity', 'warning');
      // }
    }
    values.order_lines = updatedLines;
    updateField(values);
  }

  const handleAgentChange = (index, name, value) => {
    const updatedAgents = [...values.agents];
    updatedAgents[index][name] = value || null;
    values.agents = updatedAgents;
    updateField(values);
  }


  const addRow = useCallback(async (e) => {
    e.preventDefault();
    if (await isFormValid()) {
      const updatedLines = Array.isArray(values.order_lines) ? [...values.order_lines, defaultOrderLine] : [defaultOrderLine];
      const updatedValues = { ...values, order_lines: updatedLines };
      updateField(updatedValues);
    } else {
      showToast('Fill all the required fields', 'error');
    }
  }, [isFormValid, updateField, values]);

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



  const handleFormSubmit = useCallback(
    async (isLink) => {
      if (await isFormValid()) {
        let formData = values;
        formData.order_lines = formData.order_lines.map(i => ({
          ...i,
          purchase_order_lines: i?.purchase_order_lines?.filter(x => x.allocated_quantity && !x.tagged),
        }));

        let totalConQty = formData.order_lines.reduce((a, b) => a + parseFloat(b.container_qty), 0);

        if (Number.isInteger(totalConQty)) {
          handleSubmit(formData, isLink);
        } else {
          showToast('Total container quantity must be a whole number', 'error');
        }
      } else {
        showToast('Fill all the required fields', 'error');
      }
    },
    [handleSubmit, isFormValid, values]
  );

  const openModal = async (index, sales, quantity) => {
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

    // if (isEdit && selectedProduct?.id) {
    let response = await getPurchaseByProduct(selectedProduct.product_id, selectedProduct.product_date);

    // const combinedMap = new Map(response.map(item => [item.purchase_order_line_id, item]));

    // sales.forEach(item => combinedMap.set(item.purchase_order_line_id, item));

    // list = Array.from(combinedMap.values());
    //list = (list ?? []).map(i => ({ ...i, tagged: true }));
    list = [...list, ...(response ?? [])];

    //}
    setModal({ show: true, list, index, quantity, packing_id: values.packing_id, container_qty_uom_id: selectedProduct.container_qty_uom_id, validationQty: Math.round(selectedProduct.quantity / selectedProduct.container_qty) || 0 });
  }

  const closeModal = () => {
    setModal({ show: false });
  }

  const updateSalesOrder = (index, list) => {
    handleSelectionChange(index, 'purchase_order_lines', list);
  }

  const totalAllocationQty = useMemo(() => {

    return values.order_lines?.reduce((acc, obj) => {
      return acc + (obj.purchase_order_lines?.reduce((sum, item) => sum + (item.allocated_quantity || 0), 0) || 0);
    }, 0);
  }, [values.order_lines]);

  const showEditPoLink = useMemo(() => {

    let list = (values.order_lines || []).filter(i => i?.state !== 'linked');
    if (list.length > 0) {
      return list?.reduce((acc, obj) => {
        return acc + (obj.purchase_order_lines?.reduce((sum, item) => sum + (item?.tagged ? 0 : (item.allocated_quantity || 0)), 0) || 0);
      }, 0);
    } else {
      return 1;
    }

  }, [values.order_lines])

  const loadCurrency = useMemo(() => {
    if (!values.currency_id || !currency?.data?.length) return null;
    return currency.data.find(i => i.id === values.currency_id)?.symbol || null;
  }, [values.currency_id, currency?.data]);


  const renderProductRows = useMemo(() => {
    return values?.order_lines?.map((item, i) => (
      <tr key={i}>

        <td style={{ width: "200px" }}>
          <AutocompleteInput
            placeholder="Select Product"
            options={products.data || []}
            name="short_name"
            //readOnly={!item.product_date}
            value={item.product_id}
            onChange={(value) => handleSelectionChange(i, "product_id", value)}
            error={getError(i, 'product_id')}
          />
        </td>

        <td>
          <TextInput
            name="name"
            value={item.name}
            onChange={(event) => handleSelectionChange(i, "name", event.target.value)}
            error={getError(i, 'name')}
          />
        </td>
        <td>
          <TextInput
            type="number"
            name="quantity"
            value={item.quantity || ''}
            onChange={(event) => handleSelectionChange(i, "quantity", event.target.value)}
            error={getError(i, 'quantity')}
          />
          {/* <p className="text-secondary">Available Quantity - {item.available_qty || 0}</p> */}
        </td>
        <td>
          {/* <AutocompleteInput
            placeholder="Select UoM"
            options={uom}
            value={item.product_uom_id}
            onChange={(value) => handleSelectionChange(i, "product_uom_id", value)}
            error={getError(i, 'product_uom_id')}
          /> */}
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
            value={item.container_qty || ''}
            onChange={(event) => handleSelectionChange(i, "container_qty", event.target.value)}
            error={getError(i, 'container_qty')}
          />
        </td>
        <td>  
          <AutocompleteInput
            placeholder="Select Container UoM"
            options={uom.data}
            value={item.container_qty_uom_id}
            onChange={(value) => handleSelectionChange(i, "container_qty_uom_id", value)}
            error={getError(i, 'container_qty_uom_id')}
          />
        </td>
        <td>
          <TextInput
            type="number"
            name="price_unit"
            value={item.price_unit || ''}
            onChange={(event) => handleSelectionChange(i, "price_unit", event.target.value)}
            error={getError(i, 'price_unit')}
          />
        </td>
        <td>
          <TextInput
            type="number"
            name="tolerance_val"
            value={item.tolerance_val || ''}
            onChange={(event) => handleSelectionChange(i, "tolerance_val", event.target.value)}
            error={getError(i, 'tolerance_val')}
          />
        </td>
        <td>
          <div className="custom-actions-table">
            <a className="btn btn-warning btn-sm rounded-11" onClick={() => openModal(i, item.purchase_order_lines, item.container_qty)}>
              <i className="fa fa-link" aria-hidden="true"></i>
            </a>
          </div>
        </td>
        <td><span>{(item.quantity * item.price_unit * item.container_qty)?.toFixed(2) || 0}</span></td>

        <td>
          <div className="form-group">
            <input type="date" min={UtilsService.covertToISODate(values.shipment_date ? values.shipment_date[0] : new Date())} max={UtilsService.covertToISODate(values.shipment_date ? values.shipment_date[1] : new Date())} className="form-control" name="product_date" value={item.product_date || ''} onChange={(event) => handleSelectionChange(i, "product_date", event.target.value)} />
            <span className="mathelpertext">{getError(i, 'product_date')}</span>
          </div>
        </td>

        <td>
          <div className="custom-actions-table">
            {(values.order_lines.length - 1 === i) &&
              <a className="btn btn-success btn-sm rounded-11 me-2" onClick={addRow}>
                <i className="fa fa-plus-circle" aria-hidden="true"></i>
              </a>}
            <a className="btn btn-danger btn-sm rounded-11" onClick={() => removeRow(i)}>
              <i className="fa fa-trash-o" aria-hidden="true"></i>
            </a>
          </div>

        </td>
        <td>
          {item.state ? <span className={UtilsService.getBadgeClass(item.state)}>{item.state}</span> : '--'}
        </td>
      </tr>
    ));
  }, [values.order_lines, products.data, uom.data, handleSelectionChange, getError, isEdit, addRow, removeRow]);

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

      {modal.show && <SalesPurchaseOrderModal data={modal} closeModal={closeModal} updateSalesList={updateSalesOrder} />}
      <form autoComplete="off">
        <div className="row">
          <div className="col-12 col-lg-6">
            <label className="col-form-label form-label">Applicant</label>
            <AutocompleteInput
              placeholder="Select Applicant"
              options={buyer.data}
              //readOnly={isEdit}
              value={values.buyer_id}
              onChange={(value) => handleMatChange("buyer_id", value)}
              error={errors.buyer_id}
            />
            {loadBuyerDetails()}
          </div>


          <div className="col-12 col-lg-6">
            <label className="col-form-label form-label">Shroff Bank</label>
            <AutocompleteInput
              placeholder="Select Bank"
              options={bank.data}
              value={values.bank_id}
              onChange={(value) => handleMatChange("bank_id", value)}
              error={errors.bank_id}
            />
            {loadBankDetails()}
          </div>

          <div className="col-12 col-lg-6">
            <label className="col-form-label form-label">Currency</label>
            <AutocompleteInput
              placeholder="Select Currency"
              options={currency.data}
              //readOnly={!!isEdit}
              value={values.currency_id}
              onChange={(value) => handleMatChange("currency_id", value)}
              error={errors.currency_id}
            />
          </div>

          <div className="col-12 col-lg-6">
            <label className="col-form-label form-label">Packing</label>
            <AutocompleteInput
              placeholder="Select Packing"
              options={packingMaster.data}
              value={values.packing_id}
              onChange={(value) => handleMatChange("packing_id", value)}
              error={errors.packing_id}
            />
          </div>

          <div className="col-12 col-lg-6">
            <label className="col-form-label form-label">GST Treatment</label>
            <AutocompleteInput
              placeholder="Select GST Treatment"
              options={gst_treatment}
              //readOnly={!!isEdit}
              value={values.gst_treatment}
              onChange={(value) => handleMatChange("gst_treatment", value)}
            />
          </div>
          <div className="col-12 col-lg-6">
            <label className="col-form-label form-label">Available With</label>
            <TextInput
              name="available_with"
              value={values.available_with}
              onChange={handleChange}
            // readOnly={!!isEdit}
            />
          </div>

          <div className="col-12 col-lg-6">
            <label className="col-form-label form-label">Place of expiry</label>
            <TextInput
              name="place_expiry"
              value={values.place_expiry}
              onChange={handleChange}
            //readOnly={!!isEdit}
            />
          </div>

          {/*<div className="col-12 col-lg-6">
            <label className="col-form-label form-label">Confirmation date</label>
            <div className="form-group">
              <input type="date" min={UtilsService.covertToISODate(new Date())} className="form-control" name="confirm_date" value={values.confirm_date} onChange={handleChange} />
              {errors.confirm_date && <span className="mathelpertext">{errors.confirm_date}</span>}
            </div>
          </div>

          <div className="col-12 col-lg-6">
            <label className="col-form-label form-label">Shipment date</label>
            <div className="form-group">
              <input type="date" min={UtilsService.covertToISODate(new Date())} className="form-control" name="shipment_date" value={values.shipment_date} onChange={handleChange} />
              {errors.shipment_date && <span className="mathelpertext">{errors.shipment_date}</span>}
            </div>
          </div>*/}


          <div className="col-12 col-lg-6">
            <label className="col-form-label form-label">Payment Terms</label>
            <AutocompleteInput
              placeholder="Select Payment Terms"
              options={paymentTerms.data}
              value={values.payment_term_id}
              onChange={(value) => handleMatChange("payment_term_id", value)}
              error={errors.payment_term_id}
            //readOnly={!!isEdit}
            />
          </div>

          <div className="col-12 col-lg-6">
            <label className="col-form-label form-label">Shipment date</label>
            <div className="form-group">
              <CustomDateRangePicker value={values.shipment_date} onChange={(event) => handleMatChange("shipment_date", event)} format="MMM dd,yyyy" placeholder="Select Date Range" currentYrValidate={!isEdit} />
            </div>
            {errors.shipment_date && <span className="mathelpertext">{errors.shipment_date}</span>}
          </div>

          <div className="col-12 col-lg-6">
            <label className="col-form-label form-label">Shipment Terms</label>
            <AutocompleteInput
              placeholder="Select Shipment Terms"
              options={shipmentTerms.data}
              value={values.shipment_terms_id}
              onChange={(value) => handleMatChange("shipment_terms_id", value)}
            // readOnly={!!isEdit}
            />
          </div>



          <div className="col-12 col-lg-6">
            <label className="col-form-label form-label">Port of Discharge</label>
            <AutocompleteInput
              placeholder="Select Port Discharge"
              options={portDischarge.data}
              value={values.port_discharge_id}
              onChange={(value) => handleMatChange("port_discharge_id", value)}
            // readOnly={!!isEdit}
            />
          </div>

          <div className="col-12 col-lg-6">
            <label className="col-form-label form-label">Port of Shipment</label>
            <AutocompleteInput
              placeholder="Select Port Shipment"
              options={portShipment.data}
              value={values.port_shipment_id}
              onChange={(value) => handleMatChange("port_shipment_id", value)}
            //readOnly={!!isEdit}
            />
          </div>

          <div className="col-12 col-lg-6">
            <label className="col-form-label form-label">Partialshipment</label>
            <div className="form-field-flex">
              <div className="form-check">
                <input className="form-check-input" type="radio" name="partialshipment" id="partialshipment1" checked={values.partialshipment === "yes"} value="yes" onChange={handleChange} />
                <label className="form-check-label" htmlFor="partialshipment1">
                  Allowed
                </label>
              </div>
              <div className="form-check">
                <input className="form-check-input" type="radio" name="partialshipment" id="partialshipment2" checked={values.partialshipment === "no"} value="no" onChange={handleChange} />
                <label className="form-check-label" htmlFor="partialshipment2">
                  Not Allowed
                </label>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-6">
            <label className="col-form-label form-label">Transhipment</label>
            <div className="form-field-flex">
              <div className="form-check">
                <input className="form-check-input" type="radio" name="transhipment" id="transhipment1" checked={values.transhipment === "yes"} value="yes" onChange={handleChange} />
                <label className="form-check-label" htmlFor="transhipment1">
                  Allowed
                </label>
              </div>
              <div className="form-check">
                <input className="form-check-input" type="radio" name="transhipment" id="transhipment2" checked={values.transhipment === "no"} value="no" onChange={handleChange} />
                <label className="form-check-label" htmlFor="transhipment2">
                  Not Allowed
                </label>
              </div>
            </div>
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
            &nbsp;&nbsp;<i className="fa fa-plus-circle text-success" aria-hidden="true" onClick={addRow}></i>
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
                  <th className="tablewidth">Tolerance (%)</th>
                  <th className="tablewidth">PO</th>
                  <th className="tablewidth">Subtotal({loadCurrency})</th>
                  <th className="tablewidth">Shipment Date</th>
                  <th className="tablewidth">Action</th>
                  <th className="tablewidth">State</th>
                </tr>
              </thead>
              <tbody>
                {renderProductRows}
              </tbody>
            </table>
          </div>
        </div>


        <div className="submit-btn ms-auto d-flex justify-content-end">
          {((!isEdit && totalAllocationQty === 0) || (isEdit && showEditPoLink === 0)) && (
            <button
              type="button"
              onClick={() => handleFormSubmit(true)}
              className="btn btn-success mt-1"
            >
              Create New PO
            </button>
          )}
          &nbsp;&nbsp;
          <button type="button" onClick={() => handleFormSubmit(false)} className="btn btn-primary mt-1">Save</button>
        </div>
      </form>
    </>
  )
}