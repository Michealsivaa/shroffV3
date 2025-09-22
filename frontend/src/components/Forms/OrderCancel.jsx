import { useApi, useForm } from "../../hooks";
import { FormSchema } from "../../schema";
import { useCallback, useEffect, useState } from "react";
import { UtilsService } from "../../services";
import { AutocompleteInput } from "..";

export default function OrderCancel({ setTable, setForm }) {

    let user = UtilsService.getParsedLocalStorage('user');
    const { values, errors, handleMatChange } = useForm({ supplier_id: user.company_id, company_id: user.company_id }, FormSchema.order_cancel);
    const [buyers, setBuyers] = useState([]);
    const [sales, setSales] = useState([]);
    const apiService = useApi();

    useEffect(() => {
        const fetchBuyers = async () => {
            try {
                let { buyers } = await apiService.getBuyerBySupplierId(values.supplier_id);
                setBuyers(buyers || []);
            } catch (error) {
                setBuyers([]);
            }
        };

        fetchBuyers();
    }, [values.supplier_id]);


    const changeBuyer = useCallback(async (id) => {
        try {
            const { sale_orders } = await apiService.getSalesByBuyerId(id);
            setSales(sale_orders || []);
            setTable([]);
        } catch (error) {
            setSales([]);
        }
    }, [values.buyer_id]);

    useEffect(() => {
        if (values.buyer_id) {
            changeBuyer(values.buyer_id);
        }
    }, [values.buyer_id]);

    useEffect(() => {
        if (values.sale_order_id) {
            setForm(values);
        }
    }, [values.sale_order_id]);

    return (
        <>
            <form>
                <div className="row">

                    <div className="col-12 col-lg-6">
                        <label className="col-form-label form-label">Buyer</label>
                        <AutocompleteInput
                            placeholder="Select Buyer"
                            options={buyers}
                            value={values.buyer_id}
                            onChange={(value) => handleMatChange("buyer_id", value)}
                            error={errors.buyer_id}
                        />
                    </div>

                    <div className="col-12 col-lg-6">
                        <label className="col-form-label form-label">Sales ID</label>
                        <AutocompleteInput
                            placeholder="Select Sales"
                            options={sales}
                            value={values.sale_order_id}
                            onChange={(value) => handleMatChange("sale_order_id", value)}
                            error={errors.sale_order_id}
                        />
                    </div>

                </div>
            </form>
        </>
    )
}
