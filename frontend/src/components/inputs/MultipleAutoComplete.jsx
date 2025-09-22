import { Autocomplete, TextField, Chip } from "@mui/material";
import { memo, useMemo } from "react";

const WITHOUT_AGENTS = { id: "__WITHOUT_AGENTS__", name: "Without Agents" };

const MultiSelectInput = ({
  label,
  name,
  options,
  value = [],
  onChange,
  error,
  placeholder,
  readOnly,
  withoutagent = false,
}) => {
const enhancedOptions = useMemo(() => {
  const opts = withoutagent ? [WITHOUT_AGENTS, ...options] : options;
  console.log("enhancedOptions:", opts); 
  return opts;
}, [options, withoutagent]);

  const selectedValues = useMemo(() => {
    return enhancedOptions.filter((option) => value.includes(option.id));
  }, [enhancedOptions, value]);

  const handleChange = (event, newValues) => {
    const selectedIds = newValues.map((item) => item.id);

    if (selectedIds.includes(WITHOUT_AGENTS.id)) {
      onChange([WITHOUT_AGENTS.id]);
    } else {
      const filtered = selectedIds.filter((id) => id !== WITHOUT_AGENTS.id);
      onChange(filtered);
    }
  };

  return (
    <Autocomplete
      multiple
      options={enhancedOptions}
      getOptionLabel={(option) => option?.[name] || option?.name || "" }
      value={selectedValues}
      disabled={readOnly}
      onChange={handleChange}
      renderTags={(selected, getTagProps) =>
        selected.map((option, index) => (
          <Chip
            key={option.id}
            label={name ? option[name] : option.name}
            {...getTagProps({ index })}
          />
        ))
      }
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          placeholder={placeholder}
          variant="outlined"
          error={!!error}
          helperText={error}
          size="small"
        />
      )}
      className="mb-3"
    />
  );
};

export default memo(MultiSelectInput);
