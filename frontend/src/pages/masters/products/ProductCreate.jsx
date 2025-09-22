import { Link, useNavigate } from "react-router-dom";
import { ProductForm } from "../../../components";
import { useApi } from "../../../hooks";
import { showToast } from "../../../services";

export default function ProductCreate() {

  const api=useApi();
  const navigate =useNavigate();

  const handleSubmit=async(data)=>{
    try {
      let {message } = await api.createProduct(data);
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
            <h1 className="page-title">Product Create</h1>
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
                <ProductForm  handleSubmit={handleSubmit}/>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
