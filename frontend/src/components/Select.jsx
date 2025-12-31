import { useState, useRef, useEffect } from "react";

const Select = ({
  value,
  onChange,
  options,
  placeholder = "Seçiniz...",
  className = "",
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef(null);
  const dropdownRef = useRef(null);
  const selectedOptionRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (selectRef.current && !selectRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      // Seçili öğeye scroll yap
      setTimeout(() => {
        if (selectedOptionRef.current && dropdownRef.current) {
          selectedOptionRef.current.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
          });
        }
      }, 10);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, value]);

  const selectedOption = options.find((opt) => opt.value === value);

  const handleSelect = (optionValue) => {
    onChange({ target: { value: optionValue } });
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`} ref={selectRef}>
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`
          w-full px-3 py-2.5 text-sm text-left
          border border-gray-300 dark:border-gray-600 
          rounded-lg 
          bg-white dark:bg-gray-700 
          text-gray-900 dark:text-white
          focus:ring-2 focus:ring-primary-500/60 focus:border-primary-500
          disabled:opacity-50 disabled:cursor-not-allowed
          flex items-center justify-between
          transition-all
          ${isOpen ? "ring-2 ring-primary-500/60 border-primary-500" : ""}
        `}
      >
        <span className={selectedOption ? "" : "text-gray-500 dark:text-gray-400"}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <svg
          className={`w-5 h-5 text-gray-400 dark:text-gray-500 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {isOpen && (
        <div
          ref={dropdownRef}
          className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-60 overflow-auto select-dropdown"
        >
          {options.map((option) => (
            <button
              key={option.value}
              ref={value === option.value ? selectedOptionRef : null}
              type="button"
              onClick={() => handleSelect(option.value)}
              className={`
                w-full px-3 py-2.5 text-sm text-left
                transition-colors
                ${
                  value === option.value
                    ? "bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 font-medium"
                    : "text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700"
                }
                ${option.value === "" ? "text-gray-500 dark:text-gray-400" : ""}
              `}
            >
              <div className="flex items-center justify-between">
                <span className="truncate">{option.label}</span>
                {value === option.value && (
                  <svg
                    className="w-4 h-4 text-primary-600 dark:text-primary-400 flex-shrink-0 ml-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default Select;

