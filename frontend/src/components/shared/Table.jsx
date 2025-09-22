// Table.jsx
import React, { memo, useState, useEffect } from 'react';
import Pagination from '@mui/material/Pagination';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import { InputLabel, TextField } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const Table = ({ data, columns, handleChanges, params, totalCount, navigation, navigationKey = 'id',paginationEnabled=false }) => {
  let pageSize = [10, 25, 50, 100];
  const [sort, setSort] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredData, setFilteredData] = useState(data);
  const navigate = useNavigate();

  const handleSort = (key) => {
    let type = 'desc';
    if (sort.sort_by === key && sort.sort_order === 'desc') {
      type = 'asc';
    }
    let temp = { sort_by: key, sort_order: type };
    setSort(temp);
    handleChanges({ ...temp, page: 1 });
  };

  const handleLimitChange = (event) => {
    handleChanges({ ...params, limit: event.target.value, page: 1 });
  };

  const handlePageChange = (event, value) => {
    handleChanges({ ...params, page: value });
  };

  const handleNavigate = (id) => {
    if (!navigation) return null;
    navigate(`${navigation}/${id}`);
  };

  useEffect(() => {
    if (searchTerm) {
      const filtered = data.filter((item) =>
        item?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredData(filtered);
    } else {
      setFilteredData(data);
    }
  }, [searchTerm, data]);

  return (
    <>
      {/* Filter/Search Input */}
      {/* <div className="d-flex justify-content-end mb-2">
        <TextField
          label="Search"
          size="small"
          variant="outlined"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div> */}

      <div style={{ maxHeight: !paginationEnabled ? '400px' : 'unset', overflowY: !paginationEnabled ? 'auto' : 'unset' }}>
  <table className="my-1 table table-hover my-2 table-bordered">
    <thead className="table border text-nowrap text-md-nowrap table-hover mg-b-0">
      <tr>
        {columns.map((column) => (
          <th
            key={column.key}
            scope="col"
            style={{ cursor: 'pointer' }}
          >
            {column.header}{' '}
            {column.sortable ? (
              <span onClick={() => handleSort(column.key)}>
                {sort.sort_by === column.key ? (
                  <i
                    className={
                      sort.sort_order === 'asc'
                        ? 'fa fa-sort-alpha-asc text-warning'
                        : 'text-warning fa fa-sort-alpha-desc'
                    }
                  ></i>
                ) : (
                  <i className="fa fa-sort-alpha-asc"></i>
                )}
              </span>
            ) : (
              ''
            )}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {filteredData.length > 0 ? (
        filteredData.map((row, index) => (
          <tr key={index} onClick={() => handleNavigate(row[navigationKey])}>
            {columns.map((column) => (
              <td key={column.key}>
                {column.key === 'index'
                  ? index + 1
                  : column.render
                  ? column.render(row)
                  : row[column.key] || '--'}
              </td>
            ))}
          </tr>
        ))
      ) : (
        <tr>
          <td colSpan={columns.length} className="text-center">
            No Record Found
          </td>
        </tr>
      )}
    </tbody>
  </table>
</div>


      {paginationEnabled && (
        <div className="d-flex justify-content-between my-2">
        <FormControl size="small" sx={{ m: 1, minWidth: 100 }}>
          <InputLabel id="page-limit-label">Page Limit</InputLabel>
          <Select
            labelId="page-limit-label"
            value={params.limit}
            displayEmpty
            label={'Page Limit'}
            name="limit"
            onChange={handleLimitChange}
          >
            {pageSize.map((page, i) => (
              <MenuItem key={i} value={page}>
                {page}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <Pagination
          count={Math.ceil(totalCount / params.limit)}
          page={params.page}
          onChange={handlePageChange}
          color="primary"
        />
      </div>
      )}
    </>
  );
};

export default memo(Table);
