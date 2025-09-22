import { useEffect, useState } from "react";
import { Table } from "../../../components";
import { useApi } from "../../../hooks";
import { Link } from "react-router-dom";

export default function UomList() {
  const [data, setData] = useState([]);
  const [params, setParams] = useState({ page: 1, limit: 10 });
  const [totalRecords, setTotalRecords] = useState(0);
  const apiService = useApi();

  const columns = [
    { key: "index", header: "#" },
    { key: "name", header: "Unit of Measure",sortable: true },
    { key: "action", header: "Action", render: (row) => <span>
        <i onClick={() => openModal(row.id)} className="fa fa-pencil text-success" aria-hidden="true"></i> &nbsp;
        {/* <i onClick={() => handleDelete(row.id)} className="fa fa-trash-o text-danger" aria-hidden="true"></i>  */}
    </span>}
  ];

  const fetchData = async (requestParams) => {
    try {
      const response = await apiService.getMasterUomList(requestParams);
      setData(response?.Results || []);
      setTotalRecords(response?.pagination?.total_records || 0);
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
            <h1 className="page-title">Unit of Measure</h1>
          </div>
          {/* <div className="ms-auto pageheader-btn">
            <Link to={'/company-create'} className="btn btn-primary btn-icon text-white">
              <span>
                <i className="fa fa-plus"></i>
              </span> Add
            </Link>
          </div> */}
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
