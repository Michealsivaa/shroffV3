import { memo } from "react";
import { Button, Modal } from "react-bootstrap";
import { UtilsService } from "../../services";
import { Link } from "react-router-dom";

function ViewSalesPurchaseOrder({ data, closeModal }) {
    const { show, list, sales } = data;

    return (
        <Modal show={show} backdrop="static" keyboard={false} size="xl">
            <Modal.Header>
                <Modal.Title>Linked Purchase Order</Modal.Title>
                <Button onClick={closeModal}>x</Button>
            </Modal.Header>
            <Modal.Body>
                <h5 className="text-secondary">Sales Order</h5>
                <table className="table  my-2 table-bordered">
                    <tbody>
                        <tr>
                            <td className="p-0 w-50">
                                <DetailTable

                                    details={[
                                        { label: "Created Date", value: sales.create_date },
                                        { label: "Currency", value: sales.currency_name },
                                        { label: "Packing", value: sales.packing_name },

                                    ]}
                                />
                            </td>
                            <td className="p-0 w-50">
                                <DetailTable

                                    details={[
                                        { label: "Sales Order Name", value: sales.name },
                                        { label: "Applicant", value: sales.buyer },
                                        { label: "Shipment Date", value: UtilsService.convertToMonthRange(sales.shipment_date) },

                                    ]}
                                />
                            </td>
                        </tr>
                    </tbody>
                </table>
                <AgentTable data={sales.agents || []} />
                <h5 className="text-secondary">Purchase Order</h5>

                <table className="table table-hover my-2 table-bordered">
                    <thead>
                        <tr>
                            <th>Purchase ID</th>
                            <th>Created Date</th>
                            <th>Supplier</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {(list || []).length > 0 && list.map((item, i) => (
                            <tr key={i}>
                                <td className="text-primary" title="View Purchase"><Link to={"/purchase-order/" + item.id}>{item.name} </Link></td>
                                <td>{item.date_order}</td>
                                <td>{item.partner_name || '--'}</td>
                                <td><span className={UtilsService.getBadgeClass(item.state)}>{item.state}</span></td>
                            </tr>
                        ))}
                    </tbody>
                </table>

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

const AgentTable = ({ data }) => {
    return (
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
                            <td>{idx + 1}</td>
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

export default memo(ViewSalesPurchaseOrder);
