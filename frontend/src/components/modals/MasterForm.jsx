import { memo, useEffect } from "react";
import { Button, Modal } from "react-bootstrap";
import TextInput from "../inputs/TextInput";
import { useForm } from "../../hooks";
import { FormSchema } from "../../schema";

function MasterForm({ data, closeModal, title, handleSubmit }) {

    const { values, errors, handleChange, isFormValid, updateField } = useForm({isCode:!!data.isCode}, FormSchema.masterform);

    useEffect(() => {
        if (data?.id) {
            updateField(data);
        }
    }, [data?.id]);

    const handleSave = async () => {
        if (await isFormValid()) {
            handleSubmit(values)
        }
    }

    return (
        <Modal show={data.show} backdrop="static" keyboard={false} size="md">
            <Modal.Header>
                <Modal.Title>{title}</Modal.Title>
                <Button onClick={closeModal}>x</Button>
            </Modal.Header>
            <Modal.Body>
                <form>
                    <div>
                        <div className="col-12">
                            <label className="col-form-label form-label">Name</label>
                            <TextInput
                                name="name"
                                value={values.name || ''}
                                error={errors.name}
                                onChange={handleChange}
                            />
                        </div>
                        {data?.isCode && <div className="col-12">
                            <label className="col-form-label form-label">Code</label>
                            <TextInput
                                name="code"
                                value={values.code || ''}
                                error={errors.code}
                                onChange={handleChange}
                            />
                        </div>}
                    </div>

                </form>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={closeModal}>Close</Button>
                <Button onClick={handleSave} variant="success">Save</Button>
            </Modal.Footer>
        </Modal>
    );
}

export default memo(MasterForm);
