import React, { useState, useEffect } from "react";
import { TextInput, OrderCancelForm } from "../../components";
import {  showToast } from "../../services";
import { Link, useNavigate } from "react-router-dom";
import { useApi } from "../../hooks";

export default function OrderCancellation() {

  const [products, setProducts] = useState([]);
  const [formFilter, setFormFilter] = useState({});
  const navigate = useNavigate();
  const apiService=useApi();

  useEffect(() => {
    (async () => {
      try {
        if(!formFilter.sale_order_id) return null;
        let result = await apiService.getProductBySalesId(formFilter.sale_order_id);
        setProducts(result?.products || []);
      } catch (error) {
        setProducts([]);
      }
    })();

  }, [formFilter]);

  const changeCancelQty = async(event, index) => {
    const { name, value } = event.target;
    setProducts(prevProducts => {
      const updatedProducts = [...prevProducts];
      updatedProducts[index] = { ...updatedProducts[index], [name]: value ? parseInt(value) : 0 };
      return updatedProducts;
    });
  };

  const cancelOrder = async (e) => {
    try {
      e.preventDefault();
      let cancelLines = products.filter(i => i.cancel_quantity).map(item => ({
        sale_order_line_id: item.sale_order_line_id,
        product_id: item.product_id,
        cancel_qty: item.cancel_quantity
      }));
      const request = { ...formFilter, cancel_lines: cancelLines };
      const { message } = await apiService.cancelProduct(request);
      showToast(message, 'success');
      navigate('/order-cancel');
    } catch (error) {
      showToast(error?.message, 'error');
    }
  }

  return (
    <div className="side-app">
      <div className="page-header">
        <div>
          <h1 className="page-title">Order Cancellation</h1>
        </div>
        <div className="ms-auto pageheader-btn">
          <Link to='/order-cancel' className="back-btn">
            <i className="fa fa-reply" aria-hidden="true"></i> Back
          </Link>
        </div>
      </div>
      <div className="row row-sm">
        <div className="col-lg-12">
          <div className="card custom-card">
            <div className="card-body">

              <OrderCancelForm setTable={setProducts} setForm={setFormFilter} />

              <div className="my-2 row">
                <h3 style={{ fontSize: "16px", fontWeight: "bold" }}>Products</h3>
                <div className="table-responsive custom-table-width">
                  <table className="table table-bordered">
                    <thead className="thead-light taxt-center">
                      <tr>
                        <th style={{ width: "150px" }}>Sales ID</th>
                        <th style={{ width: "150px" }}>Product</th>
                        <th style={{ width: "150px" }}>Quantity</th>
                        <th style={{ width: "150px" }}>UoM</th>
                        <th style={{ width: "150px" }}>Container Qty</th>
                        <th style={{ width: "150px" }}>Container UoM</th>
                        <th style={{ width: "150px" }}>Unit Price</th>
                        <th style={{ width: "150px" }}>Cancel Container Qty</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(products && products.length > 0) ? products.map((item, index) => (
                        <tr key={index}>
                          <td>{item.sale_order_name}</td>
                          <td>{item.short_name}</td>
                          <td>{item.quantity}</td>
                          <td>{item.product_uom_name}</td>
                          <td>{item.container_qty}</td>
                          <td>{item.container_qty_uom_name}</td>
                          <td>{item.price_unit}</td>
                          <td>
                            <TextInput
                              name="cancel_quantity"
                              type="number"
                              value={item.cancel_quantity || ''}
                              onChange={(event) => changeCancelQty(event, index)}
                            />
                          </td>

                        </tr>
                      )) : (
                        <tr>
                          <td colSpan={10}>No Product Available</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              {products.length > 0 && <div className="submit-btn ms-auto d-flex justify-content-end">
                <button type="button" onClick={cancelOrder} className="btn btn-primary mt-1">Save</button>
              </div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}