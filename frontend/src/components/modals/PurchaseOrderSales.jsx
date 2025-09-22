import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import TextInput from '../inputs/TextInput';
import { showToast } from '../../services';

function PurchaseOrderSalesModal({ data, closeModal, updateSalesList }) {

    const [tableData, setTableData] = useState([]);
    const [blockSave, setBlockSave] = useState(true);
    const { validationQty } = data;

    useEffect(() => {
        setTableData(data.list || []);
    }, [data]);


    const handleQtyChange = (e, index) => {
        const { name, value } = e.target;
        setTableData(prevTabData => {
            const updatedData = [...prevTabData];

            updatedData[index] = {
                ...updatedData[index],
                [name]: value
            };
            return updatedData;
        });
    }

    const handleFocusChange = (e, index) => {
        const { name, value } = e.target;

        setTableData(prevTabData => {
            const updatedData = [...prevTabData];
            const maxQuantity = updatedData[index]['container_qty'];
            const item = updatedData[index];
            let newValue = value ? parseFloat(value) : 0;
            let isSave = true;
            let validationPerQty = Math.round((item.quantity / item.total_allocated_qty) || 0);

            if (validationPerQty !== validationQty) {
                showToast('Puchase and Sales order Per container Qty Mismatch', 'error');
                newValue = 0;
                isSave = false;
            } else if (item['container_qty_uom_id'] !== data['container_qty_uom_id']) {
                showToast('Puchase and Sales order Container UOM Mismatch', 'warning');
                newValue = 0;
                isSave = false;
            } else if (item['packing_id'] !== data['packing_id']) {
                showToast('Puchase and Sales order Packing Mismatch', 'warning');
                newValue = 0;
                isSave = false;
            } else if (newValue > maxQuantity) {
                showToast('The entered container quantity exceeds the available remaining quantity, so the remaining quantity has been assigned', 'warning');
                newValue = maxQuantity;
                isSave = true;
            } else {
                isSave = true;
            }
            updatedData[index] = { ...item, [name]: newValue };
            setBlockSave(isSave);
            updatedData[index]['mapped'] = true;
            return updatedData;
        });

    }

    const calculateSum = useMemo(() => {
        let totalAllQty = tableData.reduce((a, b) => a + parseFloat(b.allocated_quantity || 0), 0);
        return totalAllQty;
    }, [tableData]);

    const handleSave = useCallback(() => {
        let totalAllQty = calculateSum;
        if (blockSave) {
            if (totalAllQty === 0) {
                showToast('Atleast one container qty should be entered', 'error');
            } else if (totalAllQty > data.quantity) {
                showToast('Total entered container qty should not exceed the product container qty', 'error');
            } else {
                if (tableData.filter(i => i.mapped === true).length > 0) {
                    updateSalesList(data.index, tableData);
                }
                closeModal();
            }
        }
    }, [tableData]);


    return (
        <>
            <Modal
                show={data.show}
                backdrop="static"
                keyboard={false}
                size="xl"
            >
                <Modal.Header>
                    <Modal.Title>Sales Order</Modal.Title>
                    <Button onClick={closeModal}>x</Button>
                </Modal.Header>
                <Modal.Body>

                    <table className="my-1 table table-hover my-2 table-bordered">
                        <thead className="table border text-nowrap text-md-nowrap table-hover mg-b-0">
                            <tr>
                                <td>Sales ID</td>
                                <td>Supplier</td>
                                <td>Product</td>
                                <td>Container UOM</td>
                                <td>Product Qty</td>
                                <td>Actual Container Qty</td>
                                <td>Remaining Container Qty</td>
                                <td>Container Qty</td>
                            </tr>
                        </thead>
                        <tbody>
                            {(tableData && tableData.length > 0) ? tableData.map((item, i) => (<tr key={i}>
                                <td>{item.name}</td>
                                <td>{item.customer}</td>
                                <td>{item.product_name}</td>
                                <td>{item.container_qty_uom_name}</td>
                                <td>{item.quantity}</td>
                                <td>{item.total_allocated_qty}</td>
                                <td>{item.container_qty}</td>
                                <td>
                                    <TextInput
                                        name="allocated_quantity"
                                        type='number'
                                        readOnly={!!item.tagged || !!item.linked}
                                        value={item.allocated_quantity || 0}
                                        onChange={(event) => handleQtyChange(event, i)}
                                        onBlur={(event) => handleFocusChange(event, i)}
                                    />
                                </td>
                            </tr>)) :
                                <tr>
                                    <td colSpan={8} className='text-center'>No Sales Order Available</td>
                                </tr>}
                            {(tableData && tableData.length > 0) && <tr>
                                <td colSpan={7} className='text-end'>Total Container</td>
                                <td className='text-end'>{calculateSum}/{data.quantity}</td>
                            </tr>}
                        </tbody>
                    </table>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={closeModal}>
                        Close
                    </Button>
                    {tableData.length > 0 && <Button variant="success" onClick={handleSave}>
                        Save
                    </Button>}
                </Modal.Footer>
            </Modal>
        </>
    );
}

export default memo(PurchaseOrderSalesModal);