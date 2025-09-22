import { TextField } from "@mui/material";

const TextInput = ({ label, name, type = "text", value, onChange, error, readOnly, onBlur }) => {
  return (
    <TextField
      error={!!error}
      label={label}
      name={name}
      type={type}
      value={value}
      onWheel={(event) => event.target.blur()}
      disabled={readOnly}
      onChange={onChange}
      onBlur={onBlur}
      variant="outlined"
      fullWidth
      helperText={error}
      className="mb-3"
      size="small"
    />
  );
};

export default TextInput;
