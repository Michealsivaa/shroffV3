import { Link, useNavigate } from "react-router-dom";
import { SalesForm } from "../../components";
import { showToast, UtilsService } from "../../services";
import { useApi, useBlockNavigation } from "../../hooks";
import { useEffect, useState } from "react";

export default function SalesCreate() {

  const initialValues = { available_with:'india',place_expiry:'india',partialshipment: 'yes', transhipment: 'yes', order_lines: [{ product_id: null, quantity: null, price_unit: null, container_qty: null, product_uom_id: null, container_qty_uom_id: null, tolerance_val: 5, uom_name: '' }] };
  const navigate = useNavigate();
  const user = UtilsService.getParsedLocalStorage('user');
  const apiService = useApi();
  const [blockNavigation, setBlockNavigation] = useState(true);
  const [link, setLink] = useState('');

  useBlockNavigation(blockNavigation);

  useEffect(() => {
    if (!blockNavigation) {
      navigate(link);
    }
  }, [blockNavigation, link,navigate]);

  const handleSubmit = async (data,isLink) => {
    try {
      let request = {};
      request = data;
      request.partner_id = data.buyer_id;
      request.rate_terms_id = data?.shipment_terms_id || null;
      request.company_id = user.company_id;
      let { message,id } = await apiService.createSalesOrder(request);
      setBlockNavigation(false);
      setLink(isLink?`/purchase-order/create?sales=${id}`:`/sales`);
      showToast(message, 'success');
    } catch (error) {
      showToast(error.message, 'error');
    }
  }

  return (<>
    <div className="side-app">
      <div className="page-header">
        <div>
          <h1 className="page-title">Quotation</h1>
        </div>
        <div className="ms-auto pageheader-btn">
          <Link to='/sales' className="back-btn">
            <i className="fa fa-reply" aria-hidden="true"></i> Back
          </Link>
        </div>
      </div>
      <div className="row row-sm">
        <div className="col-lg-12">
          <div className="card custom-card">
            <div className="card-body">
              <SalesForm initialValue={initialValues} handleSubmit={handleSubmit} />
            </div>
          </div>
        </div>
      </div>
    </div>

  </>)
}