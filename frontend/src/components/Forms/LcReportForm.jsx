import { useCallback, useEffect, useMemo, useState } from "react";
import { AutocompleteInput, CustomDateRangePicker, TextInput } from "..";
import { useApi, useForm } from "../../hooks";
import { FormSchema } from "../../schema";
import { showToast, UtilsService } from "../../services";
import { useSelector } from "react-redux";

export default function LcReportForm({ handleSubmit, initialValue, isEdit }) {

    const defaultDescriptionRow = {
        product_id: null,
        details: '',
        product_uom_qty: null,
        price_unit: null,
        price_subtotal: null,
        packing: '',
    }

    const createDynamicCondition = (title = '') => ({
        title: '',
        original: null,
        copy: null,
        header: '',
        footer: '',
        checklist_items: [],
    });

    const user = UtilsService.getParsedLocalStorage('user');
    const [sales, setSales] = useState([]);
    const apiService = useApi();
    const { values, errors, isFormValid, handleMatChange, handleChange, updateField } = useForm({ ...initialValue, company_id: user?.company_id }, FormSchema.lc_report_form);
    const buyer = useSelector(state => state.buyer);
    const company = useSelector(state => state.company);
    const products = useSelector(state => state.products);
    const currency = useSelector(state => state.currency);
    const lcReportMaster = useSelector(state => state.lcReportMaster?.data);
    const portDischarge = useSelector(state => state.portDischarge);
    const portShipment = useSelector(state => state.portShipment);


    useEffect(() => {
        if (isEdit) updateField(initialValue);

    }, [initialValue]);

    const fetchSales = async (requestParams) => {
        try {
            const response = await apiService.getSalesList(requestParams);
            setSales(response?.results || []);
        } catch (error) {
            setSales([]);
        }
    }

    useEffect(() => {
        const user = UtilsService.getParsedLocalStorage("user");
        if (user && typeof user === "object") {
            const { company_id, year_range } = user;
            fetchSales({ company_id, year_range });
        }
    }, []);


    useEffect(() => {

        if (!values.sale_id) return;
        (async () => {
            try {
                let { sale_order = {} } = await apiService.salesView(values.sale_id);
                const descriptionIds = sale_order?.products?.map(({ product_id, name, quantity, price_unit, subtotal }) => ({
                    product_id,
                    details: name,
                    product_uom_qty: quantity,
                    price_unit,
                    price_subtotal: subtotal
                })) || [];

                const updatedValues = {
                    ...values, description_ids: descriptionIds, beneficiary_id: sale_order.company_id, port_shipment_id: sale_order.port_shipment_id || '',
                    port_discharge_id: sale_order.port_discharge_id || '', latest_date: sale_order.shipment_date ? (JSON.parse(sale_order.shipment_date.replace(/'/g, '"')) || []).map(str => new Date(str)) : ''
                };
                updateField(updatedValues);

            } catch (error) {
                console.log(error)
            }
        })();

    }, [values.sale_id]);

    const loadBuyerDetails = (id) => {
        const selectedBuyer = buyer.data.find(item => item.id === id);
        return (<>
            <span>
                {selectedBuyer
                    ? [selectedBuyer.street, selectedBuyer.street2, selectedBuyer.city, selectedBuyer.country]
                        .filter(Boolean)
                        .join(", ")
                    : null}
            </span>
        </>);

    }
const sale_order = values.sale_order || null;


    // date has been converted from array to string
const formatDateRangeForBackend = (dates) => {
  if (
    !Array.isArray(dates) ||
    dates.length !== 2 ||
    !dates[1] ||
    isNaN(new Date(dates[1]).getTime())
  ) {
    return null; // 👈 not false or empty string
  }

  return new Date(dates[1]).toISOString().split('T')[0]; // "YYYY-MM-DD"
};



  const handleFormSubmit = useCallback(
  async () => {
    if (await isFormValid()) {
      const formattedLatestDate = formatDateRangeForBackend(values.latest_date);

     const payload = {
        ...values,
        latest_date: formattedLatestDate, // will be valid string or null
      };

      handleSubmit(payload);
    } else {
      showToast('Fill all the required fields', 'error');
    }
  },
  [values]
);


    const handleAddSection = (title) => {
        const updated = [...(values.dynamic_conditions || []), createDynamicCondition(title)];
        updateField({ ...values, dynamic_conditions: updated });
    };



    const addDescription = useCallback(() => {

        if (UtilsService.checkAllKeyValuesValidInArrOfObj(values.description_ids || [])) {
            const updatedLines = Array.isArray(values.description_ids) ? [...values.description_ids, defaultDescriptionRow] : [defaultDescriptionRow];
            const updatedValues = { ...values, description_ids: updatedLines };
            updateField(updatedValues);
        }

    }, [values]);

    const removeDescription = async (index) => {
        let updatedLines = [];
        updatedLines = values.description_ids.filter((_, i) => i !== index);
        const updatedValues = { ...values, description_ids: updatedLines };
        updateField(updatedValues);
    };

    const handleSelectionChange = async (index, name, value) => {
        const updatedLines = [...values.description_ids];
        updatedLines[index][name] = value || null;
        if (name === "product_id") {
            if (value) {
                const selectedProduct = products.data.find((product) => product.id === value);
                updatedLines[index]["details"] = selectedProduct ? selectedProduct.name : "";
                updatedLines[index]["product_uom_qty"] = 1;
                updatedLines[index]["price_unit"] = 1;
                updatedLines[index]["price_subtotal"] = 1;
                updatedLines[index]["packing"] = "";
            } else {
                updatedLines[index] = defaultDescriptionRow;
            }
        }

        values.description_ids = updatedLines;
        updateField(values);
    }

    const renderProductRows = useMemo(() => {
        return values?.description_ids?.map((item, i) => (
            <tr key={i}>

                <td style={{ width: "200px" }}>
                    <AutocompleteInput
                        placeholder="Select Product"
                        options={products.data || []}
                        name="short_name"
                        value={item.product_id}
                        readOnly={true}
                        onChange={(value) => handleSelectionChange(i, "product_id", value)}
                    />
                </td>

                <td>
                    <TextInput
                        name="details"
                        value={item.details}
                        // readOnly={true}
                        onChange={(event) => handleSelectionChange(i, "details", event.target.value)}

                    />
                </td>
                <td>
                    <TextInput
                        type="number"
                        name="product_uom_qty"
                        value={item.product_uom_qty || ''}
                        // readOnly={true}
                        onChange={(event) => handleSelectionChange(i, "product_uom_qty", event.target.value)}
                    />
                </td>
                <td>

                    <TextInput
                        type="number"
                        name="price_unit"
                        value={item.price_unit || ''}
                        // readOnly={true}
                        onChange={(event) => handleSelectionChange(i, "price_unit", event.target.value)}

                    />
                </td>
                <td>
                    <TextInput
                        type="number"
                        name="price_subtotal"
                        value={item.price_subtotal || ''}
                        // readOnly={true}
                        onChange={(event) => handleSelectionChange(i, "price_subtotal", event.target.value)}

                    />
                </td>

                <td>
                    <TextInput
                        name="packing"
                        value={item.packing}
                        // readOnly={true}
                        onChange={(event) => handleSelectionChange(i, "packing", event.target.value)}

                    />
                </td>
                {/* <td>

                    <div className="custom-actions-table">
                        {(values.description_ids.length - 1 === i) &&
                            <a className="btn btn-success btn-sm rounded-11 me-2" onClick={addDescription}>
                                <i className="fa fa-plus-circle" aria-hidden="true"></i>
                            </a>}
                        <a className="btn btn-danger btn-sm rounded-11" onClick={() => removeDescription(i)}>
                            <i className="fa fa-trash-o" aria-hidden="true"></i>
                        </a>
                    </div>
                </td> */}

            </tr>
        ));
    }, [values.description_ids]);




    return (
        <form autoComplete="off">
            <div className="row">
                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">Sales Order <span className="form-required">*</span></label>
                    <AutocompleteInput
                        placeholder="Select Sales Order"
                        options={sales}
                        value={values.sale_id}
                        onChange={(value) => handleMatChange("sale_id", value)}
                        error={errors.sale_id}
                    />

                </div>
                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">Report Name <span className="form-required">*</span></label>
                    <TextInput
                        name="name"
                        value={values.name}
                        onChange={handleChange}
                        error={errors.name}

                    />

                </div>
                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">40A: Form of Documentary Credit</label>
                    <div className="form-field-flex">
                        <div className="form-check">
                            <input className="form-check-input" type="radio" name="document_form" id="document_form1" checked={values.document_form === "revocable"} value="revocable" onChange={handleChange} />
                            <label className="form-check-label" htmlFor="document_form1">
                                REVOCABLE
                            </label>
                        </div>
                        <div className="form-check">
                            <input className="form-check-input" type="radio" name="document_form" id="document_form2" checked={values.document_form === "irrevocable"} value="irrevocable" onChange={handleChange} />
                            <label className="form-check-label" htmlFor="document_form2">
                                IRREVOCABLE
                            </label>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">20: Documentary Credit Number</label>
                    <TextInput
                        name="document_credit_number"
                        value={values?.document_credit_number || ''}
                        onChange={handleChange}
                    />

                </div>

                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">31C: Date of issue</label>
                    <div className="form-group">
                        <input type="date" className="form-control" value={values.date_of_issue_date} name="date_of_issue_date" onChange={handleChange} />

                    </div>
                </div>

                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">40E: Applicable Rules</label>
                    <TextInput
                        name="applicable_rule"
                        value={values?.applicable_rule || ''}
                        onChange={handleChange}

                    />

                </div>

                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">31D: Date of Expiry</label>
                    <div className="form-group">
                        <input type="date" className="form-control" value={values?.date_expiry_date} name="date_expiry_date" onChange={handleChange} />

                    </div>
                </div>
                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">31D: Place of Expiry</label>
                    <TextInput
                        name="place_expiry_date"
                        value={values.place_expiry_date || ''}
                        onChange={handleChange}

                    />

                </div>

                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">50: Applicant <span className="form-required">*</span></label>
                    <AutocompleteInput
                        placeholder="Select Applicant"
                        options={buyer.data || []}
                        value={values.applicant_id}
                        onChange={(value) => handleMatChange("applicant_id", value)}
                        error={errors.applicant_id}
                    />
                    {loadBuyerDetails(values.applicant_id)}

                </div>

                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">51A: Applicant Bank - FI BIC <span className="form-required">*</span></label>
                    <AutocompleteInput
                        placeholder="Select Applicant Bank"
                        options={buyer.data || []}
                        value={values.applicant_bank_id}
                        onChange={(value) => handleMatChange("applicant_bank_id", value)}
                        error={errors.applicant_bank_id}
                    />

                    {loadBuyerDetails(values.applicant_bank_id)}

                </div>



                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">59: Beneficiary - Name & Address</label>
                    <AutocompleteInput
                        placeholder="Select Beneficiary"
                        options={company.data || []}
                        value={values.beneficiary_id}
                        onChange={(value) => handleMatChange("beneficiary_id", value)}
                        error={errors.beneficiary_id}
                    />

                </div>

                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">32B: Currency Code</label>

                    <AutocompleteInput
                        placeholder="Select Currency"
                        options={currency.data}
                        value={values.currency_ans}
                        onChange={(value) => handleMatChange("currency_ans", value)}
                    />

                </div>

                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">32B: Amount</label>
                    <TextInput
                        name="amount_ans"
                        type="number"
                        value={values.amount_ans}
                        onChange={handleChange}

                    />

                </div>

                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">39A: Percentage Credit Amt Tolerance</label>
                    <div className="d-flex">
                        <TextInput
                            name="percentage_one"
                            type="number"
                            value={values.percentage_one}
                            onChange={handleChange}

                        />
                        <h3>&nbsp;/&nbsp;</h3>
                        <TextInput
                            name="percentage_two"
                            type="number"
                            value={values.percentage_two}
                            onChange={handleChange}

                        />
                    </div>
                </div>

                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">41D: Available With</label>
                    <TextInput
                        name="available_with"
                        value={values.available_with}
                        onChange={handleChange}

                    />

                </div>

                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">41D: Available By</label>
                    <TextInput
                        name="available_by"
                        value={values.available_by}
                        onChange={handleChange}

                    />

                </div>

                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">42C: Drafts At <span className="form-required">*</span></label>
                    <div className="row">
                        <div className="col-3">

                            <TextInput
                                name="at_sight"
                                type="number"
                                value={values.at_sight}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="col-3">
                            <div className="form-group">
                                <select
                                    className="form-select"
                                    onChange={handleChange}
                                    name="at_sight_date"
                                    value={values?.at_sight_date || ""}
                                >
                                    <option value="" disabled>Select</option>
                                    <option value="days">Days</option>
                                </select>
                            </div>
                        </div>

                        <div className="col-6">

                            <TextInput
                                name="at_sight_bill"
                                value={values.at_sight_bill}
                                onChange={handleChange}
                            />
                        </div>


                    </div>


                </div>

                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">42A: Drawee - FI BIC <span className="form-required">*</span></label>
                    <AutocompleteInput
                        placeholder="Select Drawee"
                        options={buyer.data || []}
                        value={values.drawee_id}
                        onChange={(value) => handleMatChange("drawee_id", value)}
                        error={errors.drawee_id}
                    />
                    {loadBuyerDetails(values.drawee_id)}

                </div>

                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">43P: Partialshipment</label>
                    <div className="form-field-flex">
                        <div className="form-check">
                            <input className="form-check-input" type="radio" name="partial_selection" id="partial_selection1" checked={values.partial_selection === "allowed"} value="allowed" onChange={handleChange} />
                            <label className="form-check-label" htmlFor="partial_selection1">
                                Allowed
                            </label>
                        </div>
                        <div className="form-check">
                            <input className="form-check-input" type="radio" name="partial_selection" id="partial_selection2" checked={values.partial_selection === "not_allowed"} value="not_allowed" onChange={handleChange} />
                            <label className="form-check-label" htmlFor="partial_selection2">
                                Not Allowed
                            </label>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">43T: Transhipment</label>
                    <div className="form-field-flex">
                        <div className="form-check">
                            <input className="form-check-input" type="radio" name="transhipment_selection" id="transhipment_selection1" checked={values.transhipment_selection === "allowed"} value="allowed" onChange={handleChange} />
                            <label className="form-check-label" htmlFor="transhipment_selection1">
                                Allowed
                            </label>
                        </div>
                        <div className="form-check">
                            <input className="form-check-input" type="radio" name="transhipment_selection" id="transhipment_selection2" checked={values.transhipment_selection === "not_allowed"} value="not_allowed" onChange={handleChange} />
                            <label className="form-check-label" htmlFor="transhipment_selection2">
                                Not Allowed
                            </label>
                        </div>
                    </div>
                </div>

                {/* <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">44E: Port of loading/Airport of Dep</label>
                    <TextInput
                        name="loading_name"
                        value={values.loading_name}
                        onChange={handleChange}

                    />

                </div> */}

                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">44E: Port of loading/Airport of Dep</label>
                    <AutocompleteInput
                        placeholder="Select Port Shipment"
                        options={portShipment.data}
                        value={values.port_shipment_id}
                        onChange={(value) => handleMatChange("port_shipment_id", value)}
                    //readOnly={!!isEdit}
                    />
                </div>

                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">44F: Port of Discharge/Airport of land</label>
                    <AutocompleteInput
                        placeholder="Select Port Discharge"
                        options={portDischarge.data}
                        value={values.port_discharge_id}
                        onChange={(value) => handleMatChange("port_discharge_id", value)}
                    // readOnly={!!isEdit}
                    />
                </div>

                {/* <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">44C: Last Date of Shipment</label>
                    <div className="form-group">
                        <input type="date" className="form-control" value={values?.latest_date} name="latest_date" onChange={handleChange} />

                    </div>

                </div> */}

                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">44C: Last Date of Shipment</label>
                    <div className="form-group">
                        <CustomDateRangePicker value={values.latest_date} onChange={(event) => handleMatChange("latest_date", event)} format="MMM dd,yyyy" placeholder="Select Date Range" />
                    </div>
                    {errors.latest_date && <span className="mathelpertext">{errors.latest_date}</span>}
                </div>

                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">45A: Description of Goods and/or Services</label>
                    <textarea className="form-control" value={values.description_of_goods} name="description_of_goods" onChange={handleChange}></textarea>

                </div>

                {/* <label className="col-form-label form-label">45A: Description of Goods and/or Services</label> */}

                {/* <textarea className="form-control" value={values.description_of_goods} name="description_of_goods" onChange={handleChange}></textarea> */}

                <div className="col-12 my-2">
                    <h3 style={{ fontSize: "14px", fontWeight: "bold" }}> Description as per LC
                        {/* &nbsp;&nbsp;<i className="fa fa-plus-circle text-success" aria-hidden="true" onClick={addDescription}></i> */}
                    </h3>
                    <div className="table-responsive custom-table-width">
                        <table className="table table-bordered">
                            <thead className="thead-light taxt-center">
                                <tr>
                                    <th className="tablewidth">Product</th>
                                    <th className="tablewidth">Item</th>
                                    <th className="tablewidth">Quantity</th>
                                    <th className="tablewidth">Unit Price</th>
                                    <th className="tablewidth">Amount</th>
                                    <th className="tablewidth">Description</th>
                                    {/* <th className="tablewidth">Action</th> */}
                                </tr>
                            </thead>
                            <tbody>
                                {/*(values.description_ids || []).length>0 ? renderProductRows : <td colSpan={7} className="text-center">
                                   <span className="fw-bold" onClick={addDescription}>
                                    Add &nbsp;&nbsp;<i className="fa fa-plus-circle text-success" aria-hidden="true"></i>
                                    </span>
                               </td>*/}
                                {renderProductRows}
                            </tbody>
                        </table>
                    </div>
                </div>



                <div className="row">
                    <div className="col-6">
                        <label className="form-label">46A: Documents Required Bill of Exchange</label>
                    </div>
                    <div className="form-check form-switch col-6">
                        <input
                            className="form-check-input my-3"
                            type="checkbox"
                            role="switch"
                            name="doc_bill_exchange"
                            checked={values?.doc_bill_exchange || false}
                            onChange={(e) => handleMatChange("doc_bill_exchange", e.target.checked)}

                        />
                    </div>
                </div>

                {values?.doc_bill_exchange && <DocumentsSection
                    values={values}
                    handleChange={handleMatChange}
                    master={lcReportMaster.bill_of_exchange}
                    fieldKey="bill_of_exchange"
                    originalName="doc_bill_original"
                    copyName="doc_bill_copy"
                    headerName="doc_bill_code"
                    footerName="doc_bill_foot_code"
                />}

                <div className="row">
                    <div className="col-6">
                        <label className="form-label">46A: Invoice Requirements Details</label>
                    </div>
                    <div className="form-check form-switch col-6">
                        <input
                            className="form-check-input my-3"
                            type="checkbox"
                            role="switch"
                            name="doc_inv_require"
                            checked={values?.doc_inv_require || false}
                            onChange={(e) => handleMatChange("doc_inv_require", e.target.checked)}

                        />
                    </div>
                </div>

                {values?.doc_inv_require && <DocumentsSection
                    values={values}
                    handleChange={handleMatChange}
                    master={lcReportMaster.invoice_requirements}
                    fieldKey="invoice_requirements_ids"
                    originalName="doc_inv_original"
                    copyName="doc_inv_copy"
                    headerName="doc_inv_code"
                    footerName="doc_inv_foot_code"
                />}

                <div className="row">
                    <div className="col-6">
                        <label className="form-label">46A: Bill of Lading</label>
                    </div>
                    <div className="form-check form-switch col-6">
                        <input
                            className="form-check-input my-3"
                            type="checkbox"
                            role="switch"
                            name="doc_bill_landing"
                            checked={values?.doc_bill_landing || false}
                            onChange={(e) => handleMatChange("doc_bill_landing", e.target.checked)}

                        />
                    </div>
                </div>

                {values?.doc_bill_landing && <div className="row">
                    <div className="col-4">

                        <label className="col-form-label form-label">Consignee</label>
                        <AutocompleteInput
                            placeholder="Select Consignee"
                            options={buyer.data || []}
                            value={values.consignee_id}
                            onChange={(value) => handleMatChange("consignee_id", value)}
                        />

                    </div>
                    <div className="col-4">

                        <label className="col-form-label form-label">Notify 1</label>
                        <AutocompleteInput
                            placeholder="Select Notify 1"
                            options={buyer.data || []}
                            value={values.notify_partner_1_id}
                            onChange={(value) => handleMatChange("notify_partner_1_id", value)}
                        />

                    </div>
                    <div className="col-4">

                        <label className="col-form-label form-label">Notify 2</label>
                        <AutocompleteInput
                            placeholder="Select Notify 2"
                            options={buyer.data || []}
                            value={values.notify_partner_2_id}
                            onChange={(value) => handleMatChange("notify_partner_2_id", value)}
                        />

                    </div>
                </div>}

                {values?.doc_bill_landing && <DocumentsSection
                    values={values}
                    handleChange={handleMatChange}
                    master={lcReportMaster.bill_of_landing}
                    fieldKey="bill_of_landing_ids"
                    originalName="doc_bill_landing_original"
                    copyName="doc_bill_landing_copy"
                    headerName="doc_bill_landing_code"
                    footerName="doc_bill_landing_foot_code"
                />}

                <div className="row">
                    <div className="col-6">
                        <label className="form-label">46A: Packing List</label>
                    </div>
                    <div className="form-check form-switch col-6">
                        <input
                            className="form-check-input my-3"
                            type="checkbox"
                            role="switch"
                            name="doc_packing_list"
                            checked={values?.doc_packing_list || false}
                            onChange={(e) => handleMatChange("doc_packing_list", e.target.checked)}

                        />
                    </div>
                </div>

                {values?.doc_packing_list && <DocumentsSection
                    values={values}
                    handleChange={handleMatChange}
                    master={lcReportMaster.packing_list}
                    fieldKey="packing_list_ids"
                    originalName="doc_packing_list_original"
                    copyName="doc_packing_list_copy"
                    headerName="doc_packing_list_code"
                    footerName="doc_packing_list_foot_code"
                />}

                <div className="row">
                    <div className="col-6">
                        <label className="form-label">46A: Insurance</label>
                    </div>
                    <div className="form-check form-switch col-6">
                        <input
                            className="form-check-input my-3"
                            type="checkbox"
                            role="switch"
                            name="doc_insurance"
                            checked={values?.doc_insurance || false}
                            onChange={(e) => handleMatChange("doc_insurance", e.target.checked)}

                        />
                    </div>
                </div>

                {values?.doc_insurance && <DocumentsSection
                    values={values}
                    handleChange={handleMatChange}
                    master={lcReportMaster.insurance_list}
                    fieldKey="insurance_ids"
                    originalName="doc_insurance_original"
                    copyName="doc_insurance_copy"
                    headerName="doc_insurance_code"
                    footerName="doc_insurance_foot_code"
                />}

                <div className="row">
                    <div className="col-6">
                        <label className="form-label">46A: Certificate of Origin</label>
                    </div>
                    <div className="form-check form-switch col-6">
                        <input
                            className="form-check-input my-3"
                            type="checkbox"
                            role="switch"
                            name="doc_certificate_origin"
                            checked={values?.doc_certificate_origin || false}
                            onChange={(e) => handleMatChange("doc_certificate_origin", e.target.checked)}

                        />
                    </div>
                </div>

                {values?.doc_certificate_origin && <DocumentsSection
                    values={values}
                    handleChange={handleMatChange}
                    master={lcReportMaster.certificate_origin}
                    fieldKey="certificate_origin_ids"
                    originalName="doc_certificate_origin_original"
                    copyName="doc_certificate_origin_copy"
                    headerName="doc_certificate_origin_code"
                    footerName="doc_certificate_origin_foot_code"
                />}


                <div className="row">
                    <div className="col-6">
                        <label className="form-label">46A: Beneficiary Certificate</label>
                    </div>
                    <div className="form-check form-switch col-6">
                        <input
                            className="form-check-input my-3"
                            type="checkbox"
                            role="switch"
                            name="doc_beneficiary_certif"
                            checked={values?.doc_beneficiary_certif || false}
                            onChange={(e) => handleMatChange("doc_beneficiary_certif", e.target.checked)}

                        />
                    </div>
                </div>

                {values?.doc_beneficiary_certif && <DocumentsSection
                    values={values}
                    handleChange={handleMatChange}
                    master={lcReportMaster.beneficiary_cert}
                    fieldKey="beneficiary_ids"
                    originalName="doc_beneficiary_certif_original"
                    copyName="doc_beneficiary_certif_copy"
                    headerName="doc_beneficiary_certif_code"
                    footerName="doc_beneficiary_certif_foot_code"
                />}

                <div className="row">
                    <div className="col-6">
                        <label className="form-label">46A: Other documents</label>
                    </div>
                    <div className="form-check form-switch col-6">
                        <input
                            className="form-check-input my-3"
                            type="checkbox"
                            role="switch"
                            name="doc_other_document"
                            checked={values?.doc_other_document || false}
                            onChange={(e) => handleMatChange("doc_other_document", e.target.checked)}

                        />
                    </div>
                </div>

                {values?.doc_other_document && <DocumentsSection
                    values={values}
                    handleChange={handleMatChange}
                    master={lcReportMaster.other_docs}
                    fieldKey="other_doc_ids"
                    originalName="doc_other_document_original"
                    copyName="doc_other_document_copy"
                    headerName="doc_other_document_code"
                    footerName="doc_other_document_foot_code"
                />}


                <div className="col-12 my-2">
                    <h3 style={{ fontSize: "14px", fontWeight: "bold" }}>
                        47A: Additional Conditions &nbsp;<i className="fa fa-plus-circle" onClick={handleAddSection}></i>
                    </h3>
                    <CheckListTable values={values} master={lcReportMaster.additional_conditions} handleChange={handleMatChange} fieldKey='additional_ids' />
                </div>

                {values.dynamic_conditions?.map((section, idx) => (
  <div key={idx} className="border p-3 my-3 position-relative">
    <DynamicDocumentsSection
      values={section}
      handleChange={(key, val) => {
        const updated = [...values.dynamic_conditions];
        updated[idx] = { ...updated[idx], [key]: val };
        updateField({ ...values, dynamic_conditions: updated });
      }}
    />

    <button
      type="button"
      className="btn btn-danger btn-sm position-absolute"
      style={{ top: 10, right: 10 }}
      onClick={() => {
        const updated = values.dynamic_conditions.filter((_, i) => i !== idx);
        updateField({ ...values, dynamic_conditions: updated });
      }}
    >
      <i className="fa fa-trash-o" />
    </button>
  </div>
))}



                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">71D: Charges</label>
                    <textarea
                        className="form-control"
                        name='charges_code'
                        value={values.charges_code}
                        onChange={handleChange}
                    />
                    <div className="form-field-flex mt-2">
                        <div className="form-check">
                            <input className="form-check-input" type="radio" name="charges_selection" id="charges_selection1" checked={values.charges_selection === "applicant"} value="applicant" onChange={handleChange} />
                            <label className="form-check-label" htmlFor="charges_selection1">
                                Applicant
                            </label>
                        </div>
                        <div className="form-check">
                            <input className="form-check-input" type="radio" name="charges_selection" id="charges_selection2" checked={values.charges_selection === "beneficiary"} value="beneficiary" onChange={handleChange} />
                            <label className="form-check-label" htmlFor="charges_selection2">
                                Beneficiary
                            </label>
                        </div>
                        <div className="form-check">
                            <input className="form-check-input" type="radio" name="charges_selection" id="charges_selection3" checked={values.charges_selection === "both"} value="both" onChange={handleChange} />
                            <label className="form-check-label" htmlFor="charges_selection3">
                                Both Beneficiary & Applicant
                            </label>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-lg-6">
                    <label className="col-form-label form-label">48: Period for Presentation in Days</label>
                    <TextInput
                        name="period_presentation_day"
                        type="number"
                        value={values.period_presentation_day}
                        onChange={handleChange}
                    />
                </div>


                <div className="row">
                    <div className="col-6">
                        <label className="form-label">78: Instr to Payg/Accptg/Negotg Bank</label>
                    </div>
                    <div className="form-check form-switch col-6">
                        <input
                            className="form-check-input my-3"
                            type="checkbox"
                            role="switch"
                            name="doc_instr_to_pay"
                            checked={values?.doc_instr_to_pay || false}
                            onChange={(e) => handleMatChange("doc_instr_to_pay", e.target.checked)}

                        />
                    </div>
                    {values?.doc_instr_to_pay && <div className="col-6">

                        <textarea
                            className="form-control"
                            name='instr_to_pay'
                            value={values.instr_to_pay}
                            onChange={handleChange}
                        />
                    </div>}
                </div>

            </div>

            <div className="submit-btn ms-auto d-flex justify-content-end">

                <button type="button" onClick={handleFormSubmit} className="btn btn-primary mt-1">Save</button>
            </div>
        </form>
    )
}

const DynamicDocumentsSection = ({ values, handleChange }) => {
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        handleChange(name, value);
    };

    return (
        <div className="col-12 my-2">
            <div className="row">
                <div className="col-6">
                    <label className="col-form-label form-label">Heading</label>
                    <TextInput
                        name="title"
                        value={values?.title || ""}
                        onChange={handleInputChange}
                    />
                </div>
            </div>
            <div className="row">
                <div className="col-6">
                    <label className="col-form-label form-label">Original</label>
                    <TextInput
                        name="original"
                        type="number"
                        value={values.original}
                        onChange={handleInputChange}
                    />
                </div>
                <div className="col-6">
                    <label className="col-form-label form-label">Copy</label>
                    <TextInput
                        name="copy"
                        type="number"
                        value={values.copy}
                        onChange={handleInputChange}
                    />
                </div>
            </div>

            <div className="row">
                <div className="col-6">
                    <label className="col-form-label form-label">Header</label>
                    <textarea
                        className="form-control"
                        name="header"
                        value={values.header}
                        onChange={handleInputChange}
                    />
                </div>
                <div className="col-6">
                    <label className="col-form-label form-label">Footer</label>
                    <textarea
                        className="form-control"
                        name="footer"
                        value={values.footer}
                        onChange={handleInputChange}
                    />
                </div>
            </div>

            <NewCheckListTable
                values={values}
                handleChange={handleChange}
                fieldKey="checklist_items"
            />
        </div>
    );
};



const DocumentsSection = ({
    values,
    handleChange,
    master = [],
    fieldKey,
    originalName,
    copyName,
    headerName,
    footerName
}) => {

    const handleInputChange = (event) => {
        event.preventDefault();
        const { name, value } = event.target;
        handleChange(name, value)
    }

    return (
        <div className="col-12 my-2">
            <div className="row">
                <div className="col-6">
                    <label className="col-form-label form-label">Original</label>
                    <TextInput
                        name={originalName}
                        type="number"
                        value={values?.[originalName]}
                        onChange={handleInputChange}
                    />
                </div>
                <div className="col-6">
                    <label className="col-form-label form-label">Copy</label>
                    <TextInput
                        name={copyName}
                        type="number"
                        value={values?.[copyName]}
                        onChange={handleInputChange}
                    />
                </div>
            </div>

            <div className="row">
                <div className="col-6">
                    <label className="col-form-label form-label">Header</label>
                    <textarea
                        className="form-control"
                        name={headerName}
                        value={values?.[headerName]}
                        onChange={handleInputChange}
                    />
                </div>
                <div className="col-6">
                    <label className="col-form-label form-label">Footer</label>
                    <textarea
                        className="form-control"
                        name={footerName}
                        value={values?.[footerName]}
                        onChange={handleInputChange}
                    />
                </div>
            </div>

            <CheckListTable values={values} master={master} handleChange={handleChange} fieldKey={fieldKey} />

        </div>
    );
};

const CheckListTable = ({
    values,
    handleChange,
    master = [],
    fieldKey,
}) => {

    const list = values?.[fieldKey] || [];

    const handleListChange = (index, newValue) => {
        const updated = [...list];
        updated[index] = newValue;
        handleChange(fieldKey, updated);
    };


    const addRow = (event) => {
        event.preventDefault();
        if (list.every(i => Boolean(i))) {
            handleChange(fieldKey, [...list, '']);
        }

    };

    const deleteRow = (index) => {
        const updated = list.filter((_, i) => i !== index);
        handleChange(fieldKey, updated);
    };

    return (
        <div className="row my-2">
            <div className="col-12 table-responsive">
                <table className="table table-bordered">
                    <thead className="thead-light text-center">
                        <tr>
                            <th className="tablewidth">Checklist</th>
                            <th className="tablewidth">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {list.length > 0 ? list.map((item, i) => (
                            <tr key={i}>
                                <td>
                                    <AutocompleteInput
                                        placeholder="Select"
                                        options={master}
                                        value={item}
                                        onChange={(val) => handleListChange(i, val)}
                                    />
                                </td>
                                <td>
                                    <div className="custom-actions-table">
                                        {list.length - 1 === i && (
                                            <button
                                                className="btn btn-success btn-sm rounded-11 me-2"
                                                onClick={addRow}
                                            >
                                                <i className="fa fa-plus-circle" aria-hidden="true"></i>
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            className="btn btn-danger btn-sm rounded-11"
                                            onClick={() => deleteRow(i)}
                                        >
                                            <i className="fa fa-trash-o" aria-hidden="true"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        )) : <tr>
                            <td colSpan={2} className="text-center">
                                <span className="fw-bold" onClick={addRow}>
                                    Add &nbsp;&nbsp;<i className="fa fa-plus-circle text-success" aria-hidden="true"></i>
                                </span>
                            </td>
                        </tr>}
                    </tbody>
                </table>
            </div>
        </div>
    );

}


const NewCheckListTable = ({
    values,
    handleChange,
    fieldKey,
}) => {
    const list = values?.[fieldKey] || [];

    const handleListChange = (index, key, newValue) => {
        const updated = [...list];
        const currentItem = Object.entries(updated[index] || {})[0] || ["", ""];
        let obj = { [key === "title" ? newValue : currentItem[0]]: key === "description" ? newValue : currentItem[1] };
        updated[index] = obj;
        handleChange(fieldKey, updated);
    };

    const getTitle = (item) => Object.keys(item || {})[0] || "";
    const getDescription = (item) => Object.values(item || {})[0] || "";

    const addRow = (e) => {
        e.preventDefault();
        const isFilled = list.every((i) => Object.keys(i).length && Object.values(i)[0]);
        if (isFilled) {
            handleChange(fieldKey, [...list, { "": "" }]);
        }
    };

    const deleteRow = (index) => {
        const updated = list.filter((_, i) => i !== index);
        handleChange(fieldKey, updated);
    };

    return (
        <div className="row my-2">
            <div className="col-12 table-responsive">
                <table className="table table-bordered">
                    <thead className="thead-light text-center">
                        <tr>
                            <th className="tablewidth">Key</th>
                            <th className="tablewidth">Value</th>
                            <th className="tablewidth">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {list.length > 0 ? (
                            list.map((item, i) => (
                                <tr key={i}>
                                    <td>
                                        <TextInput
                                            name={`key-${i}`}
                                            value={getTitle(item)}
                                            onChange={(e) => handleListChange(i, "title", e.target.value)}
                                        />
                                    </td>
                                    <td>
                                        <TextInput
                                            name={`val-${i}`}
                                            placeholder="Enter value"
                                            value={getDescription(item)}
                                            onChange={(e) => handleListChange(i, "description", e.target.value)}
                                        />
                                    </td>
                                    <td className="text-center">
                                        <div className="custom-actions-table">
                                            {i === list.length - 1 && (
                                                <button
                                                    className="btn btn-success btn-sm me-2"
                                                    onClick={addRow}
                                                >
                                                    <i className="fa fa-plus-circle" aria-hidden="true" />
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                className="btn btn-danger btn-sm"
                                                onClick={() => deleteRow(i)}
                                            >
                                                <i className="fa fa-trash-o" aria-hidden="true" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={3} className="text-center">
                                    <span className="fw-bold" onClick={addRow}>
                                        Add &nbsp;
                                        <i className="fa fa-plus-circle text-success" aria-hidden="true" />
                                    </span>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

