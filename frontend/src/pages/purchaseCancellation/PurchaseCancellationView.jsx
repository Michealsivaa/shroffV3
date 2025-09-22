import { useEffect, useMemo, useState } from "react"
import { useApi, useBlockNavigation } from "../../hooks";
import { Link, useNavigate, useParams } from "react-router-dom";
import { TextInput } from '../../components';
import { showToast, UtilsService } from "../../services";

export default function PurchaseCancellationView() {

    const [data, setData] = useState({});
    const api = useApi();
    const { id } = useParams();
    const navigate = useNavigate();
    const user = UtilsService.getParsedLocalStorage('user');

    const [blockNavigation, setBlockNavigation] = useState(true);

    useBlockNavigation(blockNavigation);

    useEffect(() => {
        if (!blockNavigation) {
            navigate('/purchase-cancellation');
        }
    }, [blockNavigation, navigate]);

    useEffect(() => {
        (async () => {
            try {
                let {order } = await api.viewPurchaseOrder(id);
                order.order_lines
                = (order.order_lines || []).flatMap(i => {
                    if ((i.sale_order_lines || []).length === 0) {
                        return [{...i,purchase_order_line_id:i.id}];
                    }
                    return i.sale_order_lines.map(x => ({ ...x, ...i,purchase_order_line_id:i.id }));
                });
                setData(order || {});
            } catch (error) {
                setData({})
            }
        })();
    }, [id]);

    const handleQuantityChange = (event, index) => {
        let { name, value } = event.target;
        setData((prev) => {
            const list = [...prev.order_lines];
            let newValue = value ? parseFloat(value) : 0;

            if (newValue > list[index]['container_qty']) {
                showToast('Entered value should not greater than container quantity', 'error');
                newValue = '';
            }
            list[index] = { ...list[index], [name]: newValue };
            return { ...prev, order_lines: list };
        });

    };


    const handleSubmit = async () => {
        try {

            let totalConQty = data?.order_lines.filter(i => i.custom_qty).reduce((a, b) => a + parseFloat(b.custom_qty), 0);

            if (!Number.isInteger(totalConQty)) {
                showToast('Total container quantity must be a whole number', 'error');
                return;
            }
            let request = data?.order_lines.filter(i => i.custom_qty).map(item => ({
                sale_order_line_id: item.sale_order_line_id,
                purchase_order_line_id: item.purchase_order_line_id,
                allocated_quantity: item.custom_qty,
                company_id:user.company_id
            }));
            if (request.length === 0) return null;
            const { message } = await api.cancelPurchaseQty({ data: request });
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
                    <Link to='/purchase-cancellation' className="back-btn">
                        <i className="fa fa-reply" aria-hidden="true"></i> Back
                    </Link>
                </div>
            </div>
            <div className="tm_invoice tm_style1 tm_type2" id="tm_download_section">
                <div className="tm_invoice_in">
                    <h1 className="page-title text-center py-5">PURCHASE CANCELLATION - {data.name}</h1>
                    <div className="tm_invoice_head tm_mb10">

                        <div className="tm_invoice_left">
                            <p className="tm_mb2"><b className="tm_primary_color">SUPPLIER:</b></p>
                            <p>{data.partner_name || '--'}</p>
                        </div>
                        <div className="tm_invoice_right text-end">
                            <p className="tm_mb2"><b className="tm_primary_color">CREATED DATE:</b></p>
                            <p>{data.date_order || '--'}</p>
                        </div>
                    </div>
                   
                    <hr />

                    <div className="tm_table tm_style1">
                        <div className="table-responsive invoice-table">
                            <table className="table table-bordered table-hover">
                                <thead>
                                    <tr>
                        
                                        <th className="tm_bold tm_white_color tm_accent_bg">Shipment Date</th>
                                        <th className="tm_bold tm_white_color tm_accent_bg">Supplier</th>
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
                                    {(data.order_lines && data.order_lines.length > 0) && data.order_lines.map((item, i) => (<tr key={i}>
                            
                                        <td>{item.product_date}</td>
                                        <td>{item.customer}</td>
                                        <td>{item.product_name}</td>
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