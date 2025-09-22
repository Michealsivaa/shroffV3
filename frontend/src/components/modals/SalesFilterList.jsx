import { memo } from "react";
import { Button, Modal } from "react-bootstrap";
import { UtilsService } from "../../services";

function SalesFilterDataModal({ data, closeModal }) {
    return (
        <Modal show={data.show} backdrop="static" keyboard={false} size="xl">
            <Modal.Header>
                <Modal.Title>Sales Order</Modal.Title>
                <Button onClick={closeModal}>x</Button>
            </Modal.Header>
            <Modal.Body>
                <SalesTable list={data.list} />
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={closeModal}>Close</Button>
            </Modal.Footer>
        </Modal>
    );
}

const SalesTable = ({ list }) => (
    <table className="my-1 table table-hover table-bordered">
        <thead className="border text-nowrap text-md-nowrap table-hover">
            <tr>
                <th>#</th>
                <th>Sales ID</th>
                <th>Buyer</th>
            </tr>
        </thead>
        <tbody>
            {list?.length ? list.map((item, i) => (
                <SalesRow key={i} item={item} index={i} />
            )) : (
                <tr>
                    <td colSpan={3} className="text-center">No Data Available</td>
                </tr>
            )}
        </tbody>
    </table>
);

const SalesRow = ({ item, index }) => (
    <>
        <tr>
            <td>{index + 1}</td>
            <td>{item.sale_order_name}</td>
            <td>{item.buyer}</td>
        </tr>
        <tr>
            <td></td>
            <td colSpan={3} className="p-0">
                <ProductTable products={item.products} />
            </td>
        </tr>
    </>
);

const ProductTable = ({ products }) => (
    <table className="table table-hover table-bordered">
        <thead>
            <tr>
                <th>#</th>
                <th>Product</th>
                <th>UOM</th>
                <th>Container Qty</th>
                <th>Allocated Qty</th>
                <th>Status</th>
            </tr>
        </thead>
        <tbody>
            {products?.length ? (
                products.map((product, idx) => (
                    <tr key={idx}>
                        <td>{idx + 1}</td>
                        <td>{product.product_name}</td>
                        <td>{product.uom}</td>
                        <td>{product.total_container}</td>
                        <td>{product.allocated_container}</td>
                        <td>
                            <span className={UtilsService.getBadgeClass(product.state)}>
                                {product.state}
                            </span>
                        </td>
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

export default memo(SalesFilterDataModal);
