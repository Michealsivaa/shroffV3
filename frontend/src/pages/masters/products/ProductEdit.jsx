import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useApi } from "../../../hooks";
import { ProductForm } from "../../../components";
import { showToast } from "../../../services";

export default function ProductEdit() {

  const { id } = useParams();
  const [data, setData] = useState({});
  const apiService = useApi();
  const navigate =useNavigate();

  useEffect(() => {
    (async () => {
      try {
        let { data = {} } = await apiService.viewMasterProductById(id);
        setData(data);
      } catch (error) {
        setData({});
      }
    })();
  }, [id]);

  const handleSubmit=async(values)=>{
    try {
      let {message} = await apiService.updateProduct(values,id);
      showToast(message,'success')
      navigate('/products');
    } catch (error) {
      showToast(error.message,'error')
    }
  }

  return (
    <>
      <div className="side-app">
        <div className="page-header">
          <div>
            <h1 className="page-title">Product Edit</h1>
          </div>
          <div className="ms-auto pageheader-btn">
            <Link to='/products' className="back-btn">
              <i className="fa fa-reply" aria-hidden="true"></i> Back
            </Link>
          </div>
        </div>
        <div className="row row-sm">
          <div className="col-lg-12">
            <div className="card custom-card">
              <div className="card-body">
                 <ProductForm  handleSubmit={handleSubmit} initialValue={data}/>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
