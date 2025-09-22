import { memo } from "react";
import { Button, Modal } from "react-bootstrap";

function ViewCancelProduct({ data, closeModal }) {

    return (
        <Modal show={data.show} backdrop="static" keyboard={false} size="xl">
            <Modal.Header>
                <Modal.Title>View Cancel Product Details</Modal.Title>
                <Button onClick={closeModal}>x</Button>
            </Modal.Header>
            <Modal.Body>
                <h5 className="text-center py-4 text-success"> Order ID - {data.data.name || data.data.purchase_order_name}</h5>
                <ProductTable  products={data.data.cancel_product}/>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={closeModal}>Close</Button>
            </Modal.Footer>
        </Modal>
    );
}


const ProductTable = ({ products }) => (
    <table className="table table-hover table-bordered">
        <thead>
            <tr>
                <th>#</th>
                <th>Product</th>
                <th>Cancel Date</th>
                <th>Container Qty</th>
                <th>Allocated Qty</th>
                <th>Cancel Qty</th>
            </tr>
        </thead>
        <tbody>
            {products?.length ? (
                products.map((product, idx) => (
                    <tr key={idx}>
                        <td>{idx + 1}</td>
                        <td>{product.product}</td>
                        <td>{product.cancel_date}</td>
                        <td>{product.container_qty}</td>
                        <td>{product.allocated_quantity}</td>
                        <td className="text-danger fw-bold">{product.cancel_quantity
                        }</td>
                        
                    </tr>
                ))
            ) : (
                <tr>
                    <td colSpan={6} className="text-center">No Data Available</td>
                </tr>
            )}
        </tbody>
    </table>
);

export default memo(ViewCancelProduct);
