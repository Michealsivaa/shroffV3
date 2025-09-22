import { useForm } from "../../hooks";
import { FormSchema } from "../../schema";
import { TextInput, AutocompleteInput } from '../../components';
import { memo, useEffect } from "react";
import { useSelector } from "react-redux";

function ProductForm({ handleSubmit, initialValue }) {

  const { values, errors, handleChange, isFormValid, updateField, handleMatChange } = useForm({}, FormSchema.product_form);
  const uom = useSelector(state => state.uom);
  const productCategory = useSelector(state => state.productCategory);

  useEffect(() => {
    if (initialValue) {
      updateField(initialValue);
    }
  }, [initialValue, updateField]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (await isFormValid()) {
      handleSubmit(values);
    }
  }

  return (
    <form onSubmit={handleSave} autoComplete="off">
      <div className="row">

      <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Product Name</label>
          <TextInput
            name="name"
            value={values.name}
            onChange={handleChange}
            error={errors.name}
          />
        </div> 

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Short Name</label>
          <TextInput
            name="short_name"
            value={values.short_name}
            onChange={handleChange}
            error={errors.short_name}
          />
        </div> 

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Product Code</label>
          <TextInput
            name="default_code"
            value={values.default_code}
            onChange={handleChange}
            error={errors.default_code}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Product Type</label>
          <TextInput
            name="prdt_type"
            value={values.prdt_type}
            onChange={handleChange}
            error={errors.prdt_type}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Product Category</label>
          <AutocompleteInput
            placeholder="Select Product Category"
            options={productCategory.data}
            value={values.categ_id}
            onChange={(value) => handleMatChange("categ_id", value)}
            error={errors.categ_id}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">UOM</label>
          <AutocompleteInput
            placeholder="Select Uom"
            options={uom.data}
            value={values.uom_id}
            onChange={(value) => handleMatChange("uom_id", value)}
            error={errors.uom_id}
          />
        </div>
      
        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">List Price</label>
          <TextInput
            name="list_price"
            type="number"
            value={values.list_price}
            onChange={handleChange}
            error={errors.list_price}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Standard Price</label>
          <TextInput
            name="standard_price"
            type="number"
            value={values.standard_price}
            onChange={handleChange}
            error={errors.standard_price}
          />
        </div>
        
      </div>
      <div className="submit-btn ms-auto d-flex justify-content-end">
        <button type="submit" className="btn btn-primary mt-1">Save</button>
      </div>
    </form>

  )
}

export default memo(ProductForm);