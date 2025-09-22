import { useEffect, useMemo, useState } from "react"
import { useApi, useBlockNavigation } from "../../hooks";
import { Link, useNavigate, useParams } from "react-router-dom";
import { TextInput } from '../../components';
import { showToast, UtilsService } from "../../services";

export default function SalesContractView() {

    const [data, setData] = useState({});
    const api = useApi();
    const { id } = useParams();
    const navigate = useNavigate();
    const user = UtilsService.getParsedLocalStorage('user');

    const [blockNavigation, setBlockNavigation] = useState(true);

    useBlockNavigation(blockNavigation);

    useEffect(() => {
        if (!blockNavigation) {
            navigate('/sales-contract');
        }
    }, [blockNavigation, navigate]);

    useEffect(() => {
        (async () => {
            try {
                let response = await api.viewSalesContract(id);
                setData(response || {});
            } catch (error) {
                setData({})
            }
        })();
    }, [id]);

    const handleQuantityChange = (event, index) => {
        let { name, value } = event.target;
        setData((prev) => {
            const list = [...prev.purchase_orders];
            let newValue = value ? parseFloat(value) : 0;

            if (newValue > list[index]['allocated_quantity']) {
                showToast('Enter value should not greater than quantity', 'error');
                newValue = '';
            }
            list[index] = { ...list[index], [name]: newValue };
            return { ...prev, purchase_orders: list };
        });

    };


    const handleSubmit = async () => {
        try {

            let totalConQty = data?.purchase_orders.filter(i => i.custom_qty).reduce((a, b) => a + parseFloat(b.custom_qty), 0);

            if (!Number.isInteger(totalConQty)) {
                showToast('Total container quantity must be a whole number', 'error');
                return;
            }
            let request = data?.purchase_orders.filter(i => i.custom_qty).map(item => ({
                sale_order_line_id: item.sale_order_line_id,
                purchase_order_line_id: item.purchase_order_line_id,
                allocated_quantity: item.custom_qty,
                sale_contract_id: item.sale_contract_id
            }));
            if (request.length === 0) return null;
            const { message } = await api.updateAllocatedQty({ updated_contract: request, company_id: user.company_id });
            setBlockNavigation(false);
            showToast(message, 'success');
        } catch (error) {
            showToast(error.message, 'error');
        }
    };

    const calculateTotalAmount = useMemo(() => {
        let total = data?.purchase_orders?.reduce((a, b) => a + (b.container_qty * b.allocated_quantity * b.price_unit), 0);
        return total?.toFixed(2);

    }, [data]);

    const calculateTotalQty = useMemo(() => {
        return data?.purchase_orders?.reduce((a, b) => a + (b.allocated_quantity || 0), 0);
    }, [data])


    return (
        <div className="side-app invoice-page-bg">
            <div className="page-header">
                <div className="ms-auto pageheader-btn">
                    <Link to='/sales-contract' className="back-btn">
                        <i className="fa fa-reply" aria-hidden="true"></i> Back
                    </Link>
                </div>
            </div>
            <div className="tm_invoice tm_style1 tm_type2" id="tm_download_section">
                <div className="tm_invoice_in">
                    <h1 className="page-title text-center py-5">SALES CONTRACT / PERFORMA INVOICE</h1>
                    <div className="tm_invoice_head tm_mb10">

                        <div className="tm_invoice_left">
                            <p className="tm_mb2"><b className="tm_primary_color">APPLICANT:</b></p>
                            <p>{data.buyer || '--'}</p>
                            <p>{data.buyer_street || ''}</p>
                            <p>{data.buyer_street2 || ''}</p>
                            <p>{data.buyer_city || ''}</p>
                            <p>{data.buyer_state || ''}</p>
                            <p>{data.buyer_country || ''}</p>
                        </div>
                        <div className="tm_invoice_right text-end">
                            <p className="tm_mb2"><b className="tm_primary_color">SUPPLIER:</b></p>
                            <p>{user.company_name || '--'}</p>
                            <p>{user.address || ''}</p>
                        </div>
                    </div>
                   
                    <hr />
                    <div className="row gy-3">
                        <div className="col-sm-6"> <b className="tm_primary_color">Contract:</b> <span>{data.name}</span> </div>
                        <div className="col-sm-6 text-sm-end"> <b className="tm_primary_color">Date:</b> <span>{data.date || '--'}</span> </div>
                    </div>
                    <hr />

                    <div className="row p-tag-space">
                        <div className="col-sm-4">
                            <b className="tm_primary_color">Port of Shipment:</b>
                            <p>{data.port_shipment_name || '--'}</p>
                        </div>
                        <div className="col-sm-4">
                            <b className="tm_primary_color">Port of Discharge:</b>
                            <p>{data.port_discharge_name || '--'}</p>
                        </div>
                        <div className="col-sm-4">
                            <b className="tm_primary_color">Terms of Payment:</b>
                            <p>{data.sale_payment_term_name || '--'}</p>
                        </div>
                        <div className="col-sm-4">
                            <b className="tm_primary_color">Terms of Shipment:</b>
                            <p>{data.shipment_terms_name || '--'}</p>
                        </div>
                        <div className="col-sm-4">
                            <b className="tm_primary_color">Available with:</b>
                            <p>{data.available_with || '--'}</p>
                        </div>
                        <div className="col-sm-4">
                            <b className="tm_primary_color">Shipment Date:</b>
                            <p>{data.shipment_date ?UtilsService.convertToMonthRange(data.shipment_date) : '--'}</p>
                        </div>
                        <div className="col-sm-4">
                            <b className="tm_primary_color">Partial:</b>
                            <p>{data.partialshipment === 'no' ? 'Not Allowed' : data.partialshipment ? 'Allowed' : '--'}</p>
                        </div>
                        <div className="col-sm-4">
                            <b className="tm_primary_color">Transhipment:</b>
                            <p>{data.transhipment === 'no' ? 'Not Allowed' : data.transhipment ? 'Allowed' : '--'}</p>
                        </div>
                    </div>

                    <div className="tm_table tm_style1">
                        <div className="table-responsive invoice-table">
                            <table className="table table-bordered table-hover">
                                <thead>
                                    <tr>
                                        {/* <th className="tm_bold tm_white_color tm_accent_bg">Supplier</th> */}
                                        <th className="tm_bold tm_white_color tm_accent_bg">Shipment Date</th>
                                        <th className="tm_bold tm_white_color tm_accent_bg">Description of Goods</th>
                                        <th className="tm_bold tm_white_color tm_accent_bg">Total Container Qty</th>
                                        <th className="tm_bold tm_white_color tm_accent_bg">Alloted Container Qty</th>
                                        <th className="tm_bold tm_white_color tm_accent_bg">Cancel Container Qty</th>
                                        <th className="tm_bold tm_white_color tm_accent_bg">Unit Price</th>
                                        <th className="tm_bold tm_white_color tm_accent_bg">
                                            Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(data.purchase_orders && data.purchase_orders.length > 0) && data.purchase_orders.map((item, i) => (<tr key={i}>
                                        {/* <td>
                                            <p>{item.supplier || '--'}</p>
                                            <p>{item.supplier_street}</p>
                                            <p>{item.supplier_street2}</p>
                                            <p>{item.supplier_city}</p>
                                            <p>{item.supplier_state}</p>
                                            <p>{item.supplier_country}</p>
                                        </td> */}
                                        <td>{item.product_date}</td>
                                        <td>{item.product_name}</td>
                                        <td>{item.container_qty} x {item.container_qty_uom_name}</td>
                                        <td>{item.allocated_quantity}</td>
                                        <td>
                                            <TextInput
                                                name="custom_qty"
                                                type="number"
                                                value={item.custom_qty}
                                                readOnly={!item.allocated_quantity}
                                                onChange={(event) => handleQuantityChange(event, i)}
                                            />
                                        </td>
                                        <td>{item.currency_symbol}{item.price_unit}</td>
                                        <td>{item.currency_symbol}{(item.container_qty * item.allocated_quantity * item.price_unit)?.toFixed(2) || 0}</td>
                                    </tr>))}
                                    <tr>
                                        <td colSpan={3}></td>
                                        <td className="tm_width_3 tm_primary_color tm_bold">{calculateTotalQty}</td>
                                        <td colSpan={2} className="text-end">Total Amount</td>
                                        <td className="tm_width_3 tm_primary_color tm_text_right tm_bold">
                                            {calculateTotalAmount}</td>
                                    </tr>
                                </tbody>

                            </table>
                        </div>
                    </div>

                    <div className="mb-4">
                        <p className="mb-1"><b className="tm_primary_color">Terms &amp; Conditions:</b></p>
                        <ul className="tm_m0 tm_note_list">
                            <li>Payment Under: 100% CAD BILL TO BILL</li>
                            <li>Documents Presentation Period 21 Days from the date of shipment</li>
                            <li>Packing: {data.packing_name || '--'}</li>
                        </ul>
                    </div>
                    <div className="mb-3">
                        <p><b>BANK:</b> {data.bank_name || '--'}<br />
                            <b>ADDRESS:</b> {[data.bank_street, data.bank_street1, data.bank_city, data.bank_state, data.bank_country, data.bank_zip].filter(Boolean).join(', ')}<br />
                            <b>SWIFT CODE:</b> {data.ifsc_code || '--'}<br />
                            <b>Account No:</b> {data.acc_number || '--'}
                        </p>
                    </div>

                    <div className="mb-3">
                        <p>All claims relating to quantity or shipping errors shall be waived by Buyer unless made in writing to Seller within thirty (30) days after delivery of goods to the address stated.</p>
                    </div>

                    <div className="tm_bottom_invoice">
                        <div className="tm_bottom_invoice_left">
                            <p className="mb-1"><b>Acceptance by Importer/Applicant</b></p>
                            <p className="mb-1">We hereby accept</p>
                            <p className="mb-5">Signature</p>
                            <p>Date</p>
                        </div>
                        <div className="tm_bottom_invoice_right">
                            <p className="mb-3">For SHROFF TEXTILE EXPORTS</p>
                            <div className="tm_logo mb-3">
                                {/* <img src={new URL('../../assets/images/sign.svg', import.meta.url).href} alt="sign" /> */}
                            </div>
                            <p className="mb-1">Authorised Signatory</p>
                        </div>
                    </div>
                </div>

                <div className="submit-btn ms-auto d-flex justify-content-end">
                    <button type="button" onClick={handleSubmit} className="btn btn-primary mt-1">Save</button>
                </div>
            </div>
        </div>
    )
}