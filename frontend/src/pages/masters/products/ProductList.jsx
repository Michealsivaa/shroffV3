import { useEffect, useState } from "react";
import { Table } from "../../../components";
import { useApi } from "../../../hooks";
import { Link } from "react-router-dom";

export default function ProductList() {
  const [data, setData] = useState([]);
  const [params, setParams] = useState({ page: 1, limit: 10 });
  const [totalRecords, setTotalRecords] = useState(0);
  const apiService = useApi();

  const columns = [
    { key: "index", header: "#"},
        // { key: "index", header: "#",render: (row) => <Link to={`/product/${row.id}`}><i className="fa fa-pencil" aria-hidden="true"></i></Link>},
    { key: "name", header: "Product Name" },
    { key: "short_name", header: "Short Name" },
    { key: "list_price", header: "Price" },
    { key: "action", header: "Action", render: (row) => <span>
        <Link to={`/product/${row.id}`}> <i onClick={() => openModal(row.id)} className="fa fa-pencil text-success" aria-hidden="true"></i></Link> &nbsp;
        {/* <i onClick={() => handleDelete(row.id)} className="fa fa-trash-o text-danger" aria-hidden="true"></i>  */}
    </span>},
  ];

  const fetchData = async (requestParams) => {
    try {
      const response = await apiService.getMasterProductList(requestParams);
      setData(response?.data || []);
      setTotalRecords(response?.pagination?.total || 0);
    } catch (error) {
      setData([]);
      setTotalRecords(0);
    }
  };

  useEffect(() => {
    fetchData(params);
  }, [params]);

  const handleParamChanges = (updatedParams) => {
    setParams((prevParams) => ({ ...prevParams, ...updatedParams }));
  };

  return (
    <>
      <div className="side-app">

        <div className="page-header">
          <div>
            <h1 className="page-title">Products</h1>
          </div>
          <div className="ms-auto pageheader-btn">
            <Link to={'/products/create'} className="btn btn-primary btn-icon text-white">
              <span>
                <i className="fa fa-plus"></i>
              </span> Add
            </Link>
          </div>
        </div>
        <div className="row row-sm">
          <div className="col-lg-12">
            <div className="card custom-card">
              <div className="card-body">

                <div className=" table-responsive">
                  <Table
                    columns={columns}
                    data={data}
                    params={params}
                    handleChanges={handleParamChanges}
                    totalCount={totalRecords}
                    navigation={'/products'}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
