import { Autocomplete, TextField } from "@mui/material";
import { memo, useMemo } from "react";

const AutocompleteInput = ({ label, name, options, value, onChange, error, placeholder, readOnly }) => {

  const selectedValue = useMemo(
    () => options?.find((option) => option.id === value) || null,
    [options, value]
  );

  return (
    <Autocomplete
      options={options}
      getOptionLabel={(option) => name ? option[name] : option.name}
      value={selectedValue}
      disabled={readOnly}
      onChange={(event, newValue) => onChange(newValue ? newValue.id : null)}
      renderInput={(params) => (
        <TextField {...params} label={label} placeholder={placeholder} variant="outlined" error={!!error}
          helperText={error} fullWidth size="small" />
      )}
      className="mb-3"
    />
  );
};

export default memo(AutocompleteInput);
