const TextInput = ({ error, errormessage, className = "", ...inputProps }) => {
  const errorId = `${inputProps.name}-error`;

  return (
    <div className="grid gap-2">
      <input
        {...inputProps}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`px-4 py-2 border-none outline-none bg-green-600/20 font-semibold tracking-wide placeholder:font-normal rounded-md ${className}`}
      />

      {error && (
        <p
          id={errorId}
          className="text-sm font-semibold dark:font-normal text-red-500 dark:text-red-400 tracking-wide pl-2"
        >
          {errormessage}
        </p>
      )}
    </div>
  );
};

export default TextInput;
