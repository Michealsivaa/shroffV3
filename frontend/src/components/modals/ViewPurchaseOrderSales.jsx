import { memo } from "react";
import { Button, Modal } from "react-bootstrap";
import { UtilsService } from "../../services";
import { Link } from "react-router-dom";

function ViewPurchaseOrderSales({ data, closeModal }) {
    const { show, list, po } = data;

    return (
        <Modal show={show} backdrop="static" keyboard={false} size="xl">
            <Modal.Header>
                <Modal.Title>Linked Sales Order</Modal.Title>
                <Button onClick={closeModal}>x</Button>
            </Modal.Header>
            <Modal.Body>
                <h5 className="text-secondary">Purchase Order</h5>
                <table className="table  my-2 table-bordered">
                    <tbody>
                        <tr>
                            <td className="p-0 w-50">
                                <DetailTable

                                    details={[
                                        { label: "Created Date", value: po.date_order },
                                        { label: "Currency", value: po.currency_name },
                                        { label: "Packing", value: po.packing_name },
                        
                                    ]}
                                />
                            </td>
                            <td className="p-0 w-50">
                                <DetailTable

                                    details={[
                                        { label: "Purchase Order Name", value: po.name },
                                        { label: "Supplier", value: po.partner_name },
                                       
                                    ]}
                                />
                            </td>
                        </tr>
                    </tbody>
                </table>
                <AgentTable data={po.agents || []}/>
                <h5 className="text-secondary">Sales Order</h5>

                <table className="table table-hover my-2 table-bordered">
                <thead>
                <tr>
                    <th>Sales ID</th>
                    <th>Created Date</th>
                    <th>Buyer</th>
                    <th>Status</th>
                </tr>
                </thead>
                <tbody>
                    {(list || []).length > 0 && list.map((item,i)=>(
                      <tr key={i}>                
                        <td className="text-primary" title="View Sales"><Link to={"/sales/"+item.id}>{item.name} </Link></td>
                        <td>{item.create_date}</td>
                        <td>{item.buyer}</td>
                        <td><span className={UtilsService.getBadgeClass(item.state)}>{item.state}</span></td>
                     </tr>
                    ))}
                </tbody>
                </table>
                {/*<div className="accordion accordion-flush my-2" id="accordionFlushExample">
                    {list?.map((item, i) => (
                        <div key={i} className="accordion-item">
                            <h2 className="accordion-header">
                                <button
                                    className={`accordion-button ${i === 0 ? "" : "collapsed"}`}
                                    type="button"
                                    data-bs-toggle="collapse"
                                    data-bs-target={`#flush-collapse-${i}`}
                                    aria-expanded={i === 0 ? "true" : "false"}
                                    aria-controls={`flush-collapse-${i}`}
                                >
                                    {item.name}
                                </button>
                            </h2>
                            <div
                                id={`flush-collapse-${i}`}
                                className={`accordion-collapse collapse ${i === 0 ? "show" : ""}`}
                                data-bs-parent="#accordionFlushExample"
                            >
                                <div className="accordion-body">
                                    <table className="table  my-2 table-bordered">
                                        <tbody>
                                            <tr>
                                                <td className="p-0 w-50">
                                                    <DetailTable

                                                        details={[
                                                            { label: "Created Date", value: item.create_date },
                                                            { label: "Applicant", value: item.buyer },
                                                            { label: "Currency", value: item.currency_name },
                                                            { label: "Available With", value: item.available_with },
                                                            { label: "Shipment Date", value: UtilsService.convertToMonthRange(item.shipment_date) },
                                                            { label: "Transhipment", value: item.transhipment==='yes'?'Allowed':'Not Allowed' },
                                                            { label: "Payment Terms", value: item.payment_term_name },
                                                            { label: "Port of Discharge", value: item.port_discharge_name },
                                                            { label: "Bank Name", value: item.bank_name },
                                                            { label: "Bank Address", value: `${item.bank_street}, ${item.bank_street1}, ${item.bank_city}, ${item.bank_state}, ${item.bank_country}, ${item.bank_zip}` },
                                                        ]}
                                                    />
                                                </td>
                                                <td className="p-0 w-50">
                                                    <DetailTable

                                                        details={[
                                                            { label: "Supplier", value: item.company_name },
                                                            { label: "GST Treatment", value: item.gst_treatment },
                                                            
                                                            { label: "Place of Expiry", value: item.place_expiry },
                                                            { label: "Partial Shipment", value: item.partialshipment==='yes'?'Allowed':'Not Allowed' },
                                                            { label: "Shipment Terms", value: item.shipment_terms_name },
                                                            { label: "Port of Shipment", value: item.port_shipment_name },
                                                            { label: "Bank Acc No", value: item.acc_number },
                                                            { label: "Bank IFSC No", value: item.ifsc_code },
                                                            { label: "Packing", value: item.packing_name },
                                                        ]}
                                                    />
                                                </td>
                                            </tr>
                                            <tr>
                                                <td colSpan={3} className="p-0">
                                                    <ProductTable products={item.products} />
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                    <AgentTable data={item.agents || []}/>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>*/}
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={closeModal}>Close</Button>
            </Modal.Footer>
        </Modal>
    );
}

const DetailTable = ({ details }) => (
    <table className="table table-borderless">
        <tbody>
            {details.map(({ label, value }, index) => (
                <tr key={index}>
                    <td className="fw-bold">{label}</td>
                    <td>{value || "--"}</td>
                </tr>
            ))}
        </tbody>
    </table>
);

const AgentTable=({data})=>{
return(
    <table className="table table-bordered">
        <thead>
            <tr className="bg-warning">
                <th>#</th>
                <th>Agent Name</th>
                <th>Agent Commission</th>
                <th>Commission Type</th>
            </tr>
        </thead>
        <tbody>
            {data?.length ? (
                data.map((item, idx) => (
                    <tr key={idx}>
                    <td>{idx+1}</td>
                    <td>{item.agent_name}</td>
                    <td>{item.agent_com}</td>
                    <td>{item.agent_type_name}</td>
                </tr>
                ))
            ) : (
                <tr>
                    <td colSpan={3} className="text-center">No Data Available</td>
                </tr>
            )}
        </tbody>
    </table>
)
}

const ProductTable = ({ products }) => (
    <table className="table table-bordered">
        <thead>
            <tr className="bg-warning">
                <th>#</th>
                <th>Product</th>
                <th>Qty</th>
                <th>UOM</th>
                <th>Container Qty</th>
                <th>Container UOM</th>
                <th>Status</th>
            </tr>
        </thead>
        <tbody>
            {products?.length ? (
                products.map((product, idx) => (
                    <ProductRow key={idx} product={product} idx={idx} />
                ))
            ) : (
                <tr>
                    <td colSpan={7} className="text-center">No Data Available</td>
                </tr>
            )}
        </tbody>
    </table>
);

const ProductRow = ({ product, idx }) => (
    <>
        <tr className="table-bg-row">
            <td>{idx + 1}</td>
            <td>{product.product_name}</td>
            <td>{product.quantity}</td>
            <td>{product.product_uom_name}</td>
            <td>{product.container_qty}</td>
            <td>{product.container_qty_uom_name}</td>
            <td>
                <span className={UtilsService.getBadgeClass(product.state)}>{product.state}</span>
            </td>
        </tr>
        <tr>
            <td colSpan={7}>
                <CustomerTable purchaseOrderLines={product.purchase_order_lines} />
            </td>
        </tr>
    </>
);

const CustomerTable = ({ purchaseOrderLines }) => (
    <table className="table table-bordered">
        <thead >
            <tr className="bg-info">
                <th>Vendor</th>
                <th>Product Qty</th>
                <th>Actual Container Qty</th>
                <th>Remaining Container Qty</th>
                <th>Allocated Container Qty</th>
            </tr>
        </thead>
        <tbody>
            {purchaseOrderLines?.length ? (
                purchaseOrderLines.map((itm, idx) => (
                    <tr key={idx}>
                        <td>{itm.customer}</td>
                        <td>{itm.quantity}</td>
                        <td>{itm.total_allocated_qty}</td>
                        <td>{itm.remaining_quantity}</td>
                        <td>{itm.allocated_quantity}</td>
                    </tr>
                ))
            ) : (
                <tr>
                    <td colSpan={5} className="text-center">No data found</td>
                </tr>
            )}
        </tbody>
    </table>
);

export default memo(ViewPurchaseOrderSales);
