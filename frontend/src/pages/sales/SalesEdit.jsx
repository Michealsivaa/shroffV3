import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom";
import { showToast } from "../../services";
import { SalesForm } from "../../components";
import { useApi, useBlockNavigation } from "../../hooks";

export default function SalesEdit() {

  const { id } = useParams();
  const [data, setData] = useState({});
  const navigate = useNavigate();
  const apiService = useApi();
  const [link, setLink] = useState('');

  const [blockNavigation, setBlockNavigation] = useState(true);

  useBlockNavigation(blockNavigation);

  useEffect(() => {
    if (!blockNavigation) {
      navigate(link);
    }
  }, [blockNavigation, link,navigate]);

  useEffect(() => {
    (async () => {
      try {
        let { sale_order } = await apiService.salesView(id);
         
        setData({
          ...sale_order,
          shipment_date:sale_order.shipment_date ?(JSON.parse(sale_order.shipment_date.replace(/'/g, '"')) || []).map(str => new Date(str)) :null,
          order_lines: (sale_order.products || []).map(i => ({
            ...i,
            purchase_order_lines: (i.purchase_order_lines || []).map(x => ({ ...x, tagged: true })),
          })),
        });
      } catch (error) {
        setData({});
      }
    })();
  }, [id]);

  const handleSubmit = async (values,isLink) => {
    try {
      let request = {};
      request = values;
      request.products = values.order_lines;
      request.partner_id = values?.buyer_id || null;
      request.rate_terms_id = values?.shipment_terms_id || null;
      request.company_id = values?.supplier_id || null;
      let { message } = await apiService.updateSalesOrder(request, id);
      setBlockNavigation(false);
      setLink(isLink?`/purchase-order/create?sales=${id}`:`/sales`);
      showToast(message, 'success');
    } catch (error) {
      console.log(error)
      showToast(error.message, 'error');
    }

  }

  return (
    <>

      <div className="side-app">
        <div className="page-header">
          <div>
            <h1 className="page-title">Quotation - {data?.name}</h1>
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
                <div className="page-title-flex">
                <span className="fw-bold">Created Date : {data.create_date}</span>
                  <div className="ms-auto">
                    <p>
                      <img className="supplier-img" src={new URL('../../assets/images/supplier-icon.png', import.meta.url).href} alt="logo" />
                      <span className="fw-bold"> Actual Supplier : </span> {data?.company_name}
                    </p>
                  </div>
                  
                </div>

                <SalesForm initialValue={data} handleSubmit={handleSubmit} isEdit={true} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
