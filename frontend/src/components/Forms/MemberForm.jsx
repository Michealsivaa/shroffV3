import { useForm } from "../../hooks";
import { FormSchema } from "../../schema";
import { AutocompleteInput, TextInput } from '..';
import { memo, useEffect } from "react";
import { useSelector } from "react-redux";
import { showToast } from "../../services";

function MemberForm({ handleSubmit, initialValue }) {

  const { values, errors, handleChange, isFormValid, updateField, handleMatChange } = useForm({}, FormSchema.member_form);
  const country = useSelector(state => state.country);
  const states = useSelector(state => state.states);

  useEffect(() => {
    if (initialValue) {
      updateField(initialValue);
    }
  }, [initialValue, updateField]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!values?.contact_type_supplier && !values?.contact_type_agent && !values?.contact_type_buyer) {
      showToast('One must choose either "Yes" for Supplier, Buyer, or Agent', 'error');
    }
    if (await isFormValid()) {
      handleSubmit(values);
    }
  }

  const handleMemberChange = (event) => {
    const { value, name } = event.target;
    const obj = {
      contact_type_supplier: false,
      contact_type_agent: false,
      contact_type_buyer: false,
      [name]: JSON.parse(value),
    };
    updateField(obj)
  }



  return (
    <form onSubmit={handleSave} autoComplete="off">
      <div className="row">
        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Member Name</label>
          <TextInput
            name="name"
            value={values.name}
            onChange={handleChange}
            error={errors.name}
          />
        </div>
        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Email</label>
          <TextInput
            name="email"
            value={values.email}
            onChange={handleChange}
            error={errors.email}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Mobile Number</label>
          <TextInput
            name="mobile"
            type="number"
            value={values.mobile}
            onChange={handleChange}
            error={errors.mobile}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Phone Number</label>
          <TextInput
            name="phone"
            type="number"
            value={values.phone}
            onChange={handleChange}
            error={errors.phone}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Street</label>
          <TextInput
            name="street"
            value={values.street}
            onChange={handleChange}
            error={errors.street}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Street 2</label>
          <TextInput
            name="street2"
            value={values.street2}
            onChange={handleChange}
            error={errors.street2}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">City</label>
          <TextInput
            name="city"
            value={values.city}
            onChange={handleChange}
            error={errors.city}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">State</label>
          <AutocompleteInput
            placeholder="Select State"
            options={states.data || []}
            value={values.state_id}
            onChange={(value) => handleMatChange("state_id", value)}
            error={errors.state_id}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Country</label>
          <AutocompleteInput
            placeholder="Select Country"
            options={country.data || []}
            value={values.country_id}
            onChange={(value) => handleMatChange("country_id", value)}
            error={errors.country_id}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">ZIP Code</label>
          <TextInput
            name="zip"
            type="number"
            value={values.zip}
            onChange={handleChange}
            error={errors.zip}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">GST Treatment</label>
          <TextInput
            name="gst_treatment"
            value={values.gst_treatment}
            onChange={handleChange}
            error={errors.gst_treatment}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">VAT</label>
          <TextInput
            name="vat"
            type="number"
            value={values.vat}
            onChange={handleChange}
            error={errors.vat}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">VAT Tax</label>
          <TextInput
            name="vat_tax"
            type="number"
            value={values.vat_tax}
            onChange={handleChange}
            error={errors.vat_tax}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Supplier</label>
          <div className="form-field-flex">
            <div className="form-check">
              <input
                className="form-check-input"
                type="radio"
                name="contact_type_supplier"
                id="contact_type_supplier_yes"
                checked={values.contact_type_supplier === true}
                value={true}
                onChange={handleMemberChange}
              />
              <label className="form-check-label" htmlFor="contact_type_supplier_yes">
                Yes
              </label>
            </div>
            <div className="form-check">
              <input
                className="form-check-input"
                type="radio"
                name="contact_type_supplier"
                id="contact_type_supplier_no"
                checked={values.contact_type_supplier === false}
                value={false}
                onChange={handleMemberChange}
              />
              <label className="form-check-label" htmlFor="contact_type_supplier_no">
                No
              </label>
            </div>
          </div>
        </div>


        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Buyer</label>
          <div className="form-field-flex">
            <div className="form-check">
              <input
                className="form-check-input"
                type="radio"
                name="contact_type_buyer"
                id="contact_type_buyer_yes"
                checked={values.contact_type_buyer === true}
                value={true}
                onChange={handleMemberChange}
              />
              <label className="form-check-label" htmlFor="contact_type_buyer_yes">
                Yes
              </label>
            </div>
            <div className="form-check">
              <input
                className="form-check-input"
                type="radio"
                name="contact_type_buyer"
                id="contact_type_buyer_no"
                checked={values.contact_type_buyer === false}
                value={false}
                onChange={handleMemberChange}
              />
              <label className="form-check-label" htmlFor="contact_type_buyer_no">
                No
              </label>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Agent</label>
          <div className="form-field-flex">
            <div className="form-check">
              <input
                className="form-check-input"
                type="radio"
                name="contact_type_agent"
                id="contact_type_agent_yes"
                checked={values.contact_type_agent === true}
                value={true}
                onChange={handleMemberChange}
              />
              <label className="form-check-label" htmlFor="contact_type_agent_yes">
                Yes
              </label>
            </div>
            <div className="form-check">
              <input
                className="form-check-input"
                type="radio"
                name="contact_type_agent"
                id="contact_type_agent_no"
                checked={values.contact_type_agent === false}
                value={false}
                onChange={handleMemberChange}
              />
              <label className="form-check-label" htmlFor="contact_type_agent_no">
                No
              </label>
            </div>
          </div>
        </div>

      </div>
      <div className="submit-btn ms-auto d-flex justify-content-end">
        <button type="submit" className="btn btn-primary mt-1">Save</button>
      </div>
    </form>

  )
}

export default memo(MemberForm);