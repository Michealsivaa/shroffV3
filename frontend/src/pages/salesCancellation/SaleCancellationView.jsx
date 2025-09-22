import { useEffect, useMemo, useState } from "react"
import { useApi, useBlockNavigation } from "../../hooks";
import { Link, useNavigate, useParams } from "react-router-dom";
import { TextInput } from '../../components';
import { showToast, UtilsService } from "../../services";

export default function SaleCancellationView() {

    const [data, setData] = useState({});
    const api = useApi();
    const { id } = useParams();
    const navigate = useNavigate();
    const user = UtilsService.getParsedLocalStorage('user');

    const [blockNavigation, setBlockNavigation] = useState(true);

    useBlockNavigation(blockNavigation);

    useEffect(() => {
        if (!blockNavigation) {
            navigate('/sales-cancellation');
        }
    }, [blockNavigation, navigate]);

    useEffect(() => {
        (async () => {
            try {
                let {sale_order } = await api.salesView(id);
                sale_order.products = (sale_order.products || []).flatMap(i => {
                    if ((i.purchase_order_lines || []).length === 0) {
                        return [{...i,sale_order_line_id:i.id}];
                    }
                    return i.purchase_order_lines.map(x => ({ ...x, ...i,sale_order_line_id:i.id }));
                });
            
                setData(sale_order || {});
            } catch (error) {
                setData({})
            }
        })();
    }, [id]);

    const handleQuantityChange = (event, index) => {
        let { name, value } = event.target;
        setData((prev) => {
            const list = [...prev.products];
            let newValue = value ? parseFloat(value) : 0;

            if (newValue > list[index]['container_qty']) {
                showToast('Entered value should not greater than container quantity', 'error');
                newValue = '';
            }
            list[index] = { ...list[index], [name]: newValue };
            return { ...prev, products: list };
        });

    };


    const handleSubmit = async () => {
        try {

            let totalConQty = data?.products.filter(i => i.custom_qty).reduce((a, b) => a + parseFloat(b.custom_qty), 0);

            if (!Number.isInteger(totalConQty)) {
                showToast('Total container quantity must be a whole number', 'error');
                return;
            }
            let request = data?.products.filter(i => i.custom_qty).map(item => ({
                sale_order_line_id: item.sale_order_line_id,
                purchase_order_line_id: item.purchase_order_line_id,
                allocated_quantity: item.custom_qty,
                company_id:user.company_id
            }));
            if (request.length === 0) return null;
            const { message } = await api.cancelSalesQty({ data: request });
            setBlockNavigation(false);
            showToast(message, 'success');
        } catch (error) {
            showToast(error.message, 'error');
        }
    };


    return (
        <div className="side-app invoice-page-bg">
            <div className="page-header">
                <div className="ms-auto pageheader-btn">
                    <Link to='/sales-cancellation' className="back-btn">
                        <i className="fa fa-reply" aria-hidden="true"></i> Back
                    </Link>
                </div>
            </div>
            <div className="tm_invoice tm_style1 tm_type2" id="tm_download_section">
                <div className="tm_invoice_in">
                    <h1 className="page-title text-center py-5">SALES CANCELLATION - {data.name}</h1>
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

                    <div className="row p-tag-space">
                        <div className="col-sm-4">
                            <b className="tm_primary_color">Created Date:</b>
                            <p>{data.create_date || '--'}</p>
                        </div>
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
                            <p>{data.payment_term_name || '--'}</p>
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
                        
                                        <th className="tm_bold tm_white_color tm_accent_bg">Shipment Date</th>
                                        <th className="tm_bold tm_white_color tm_accent_bg">Customer</th>
                                        <th className="tm_bold tm_white_color tm_accent_bg">Prouduct</th>
                                        <th className="tm_bold tm_white_color tm_accent_bg">Total Container Qty</th>
                                        <th className="tm_bold tm_white_color tm_accent_bg">Allocated Container Qty</th>
                                        <th className="tm_bold tm_white_color tm_accent_bg">Cancel Container Qty</th>
                                        {/*<th className="tm_bold tm_white_color tm_accent_bg">Unit Price</th>
                                        <th className="tm_bold tm_white_color tm_accent_bg">
                                            Amount</th>*/}
                                    </tr>
                                </thead>
                                <tbody>
                                    {(data.products && data.products.length > 0) && data.products.map((item, i) => (<tr key={i}>
                            
                                        <td>{item.product_date}</td>
                                        <td>{item.customer}</td>
                                        <td>{item.short_name}</td>
                                        <td>{item.container_qty}</td>
                                        <td>{item.allocated_quantity || 0}</td>
                                        <td>
                                            <TextInput
                                                name="custom_qty"
                                                type="number"
                                                value={item.custom_qty}
                                               // readOnly={!item.allocated_quantity}
                                                onChange={(event) => handleQuantityChange(event, i)}
                                            />
                                        </td>
                                        {/*<td>{item.currency_symbol}{item.price_unit}</td>
                                        <td>{item.currency_symbol}{(item.container_qty * item.allocated_quantity * item.price_unit)?.toFixed(2) || 0}</td>*/}
                                    </tr>))}
                            
                                </tbody>

                            </table>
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