import * as React from "react";
import { ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";
import { DayPicker } from "react-day-picker";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { getMonths, getYears } from "@/lib/utils";

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}) {
  const months = React.useMemo(() => getMonths(), []);
const years = React.useMemo(() => getYears(1960, 2099).reverse(), []);
  const [currentMonth, setCurrentMonth] = React.useState(new Date());


  const CustomCaption = ({ displayMonth }) => {
const [isMonthOpen, setIsMonthOpen] = React.useState(false);
  const [isYearOpen, setIsYearOpen] = React.useState(false);
  const monthRef = React.useRef(null);
  const yearRef = React.useRef(null);
  const yearRefs = React.useRef({});

React.useEffect(() => {
  if (isYearOpen && yearRefs.current[displayMonth.getFullYear()]) {
    yearRefs.current[displayMonth.getFullYear()].scrollIntoView({
      block: "center",
      behavior: "smooth",
    });
  }
}, [isYearOpen, displayMonth]);

    // Close dropdowns when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (monthRef.current && !monthRef.current.contains(event.target)) {
        setIsMonthOpen(false);
      }
      if (yearRef.current && !yearRef.current.contains(event.target)) {
        setIsYearOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle keyboard navigation
  React.useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMonthOpen(false);
        setIsYearOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);


    const handleMonthSelect = (monthIndex) => {
      const newDate = new Date(displayMonth);
      newDate.setMonth(monthIndex);
      setCurrentMonth(newDate);
      setIsMonthOpen(false);
    };

    const handleYearSelect = (year) => {
      const newDate = new Date(displayMonth);
      newDate.setFullYear(year);
      setCurrentMonth(newDate);
      setIsYearOpen(false);
    };

    const toggleMonthDropdown = (e) => {
      e.preventDefault();
      e.stopPropagation();
      setIsMonthOpen(prev => !prev);
      setIsYearOpen(false);
    };

    const toggleYearDropdown = (e) => {
      e.preventDefault();
      e.stopPropagation();
      setIsYearOpen(prev => !prev);
      setIsMonthOpen(false);
    };

    return (
      <div className="flex justify-center items-center gap-2 mb-4">
        {/* Month Dropdown */}
        <div className="relative" ref={monthRef}>
          <button
            type="button"
            onClick={toggleMonthDropdown}
            aria-expanded={isMonthOpen}
            aria-haspopup="listbox"
            className="flex items-center justify-between min-w-[120px] px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md"
          >
            <span>{months[displayMonth.getMonth()]}</span>
            <ChevronDown className={`w-4 h-4 ml-2 transition-transform duration-200 ${isMonthOpen ? 'rotate-180' : ''}`} />
          </button>
          
          {isMonthOpen && (
            <div 
              className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-50 max-h-60 overflow-y-auto backdrop-blur-sm"
              role="listbox"
            >
              {months.map((month, idx) => (
                <button
                  key={`month-${idx}`}
                  type="button"
                  role="option"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleMonthSelect(idx);
                  }}
                  className={`w-full text-left px-4 py-2.5 text-sm hover:bg-primary/10 hover:text-primary transition-colors duration-150 first:rounded-t-xl last:rounded-b-xl ${
                    idx === displayMonth.getMonth() 
                      ? 'bg-primary/10 text-primary font-medium' 
                      : 'text-gray-700'
                  }`}
                >
                  {month}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Year Dropdown */}
        <div className="relative" ref={yearRef}>
          <button
            type="button"
            onClick={toggleYearDropdown}
            aria-expanded={isYearOpen}
            aria-haspopup="listbox"
            className="flex items-center justify-between min-w-[80px] px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md"
          >
            <span>{displayMonth.getFullYear()}</span>
            <ChevronDown className={`w-4 h-4 ml-2 transition-transform duration-200 ${isYearOpen ? 'rotate-180' : ''}`} />
          </button>
          
          {isYearOpen && (
            <div 
              className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-50 max-h-60 overflow-y-auto backdrop-blur-sm"
              role="listbox"
            >
              {years.map((year) => (
                <button
  key={`year-${year}`}
  ref={(el) => {
    if (el) yearRefs.current[year] = el;
  }}
  type="button"
  role="option"
  onClick={(e) => {
    e.preventDefault();
    e.stopPropagation();
    handleYearSelect(year);
  }}
  className={`w-full text-left px-4 py-2.5 text-sm hover:bg-primary/10 hover:text-primary transition-colors duration-150 first:rounded-t-xl last:rounded-b-xl ${
    year === displayMonth.getFullYear() 
      ? 'bg-primary/10 text-primary font-medium' 
      : 'text-gray-700'
  }`}
>
  {year}
</button>

              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
      <DayPicker
        month={currentMonth}
        onMonthChange={setCurrentMonth}
        showOutsideDays={showOutsideDays}
        className={cn("p-6", className)}
        classNames={{
          months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
          month: "space-y-4",
          caption: "flex justify-center pt-1 relative items-center",
          caption_label: "text-lg font-semibold text-gray-900",
          nav: "space-x-1 flex items-center",
          nav_button: cn(
            buttonVariants({ variant: "outline" }),
            "h-9 w-9 bg-transparent p-0 opacity-50 hover:opacity-100 rounded-full border-0 hover:bg-primary/10 hover:text-primary transition-all duration-200"
          ),
          nav_button_previous: "absolute left-1",
          nav_button_next: "absolute right-1",
          table: "w-full border-collapse space-y-1 mt-4",
          head_row: "flex",
          head_cell: "text-gray-500 rounded-md w-10 font-medium text-[0.8rem] uppercase tracking-wide",
          row: "flex w-full mt-2",
          cell: "h-10 w-10 text-center text-sm p-0 relative [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected].day-outside)]:bg-primary/10 [&:has([aria-selected])]:bg-primary/10 first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
          day: cn(
            buttonVariants({ variant: "ghost" }),
            "h-10 w-10 p-0 font-normal aria-selected:opacity-100 rounded-full hover:bg-primary/10 hover:text-primary transition-all duration-200"
          ),
          day_range_end: "day-range-end",
          day_selected: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground shadow-md",
          day_today: "font-semibold ring-1 ring-primary/50 text-primary",
          day_outside: "day-outside text-gray-400 opacity-50 aria-selected:bg-primary/5 aria-selected:text-primary aria-selected:opacity-30",
          day_disabled: "text-gray-400 opacity-50 cursor-not-allowed",
          day_range_middle: "aria-selected:bg-primary/10 aria-selected:text-primary",
          day_hidden: "invisible",
          ...classNames,
        }}
        components={{
          IconLeft: ({ className, ...props }) => (
            <ChevronLeft className={cn("h-5 w-5 text-gray-600", className)} {...props} />
          ),
          IconRight: ({ className, ...props }) => (
            <ChevronRight className={cn("h-5 w-5 text-gray-600", className)} {...props} />
          ),
          Caption: CustomCaption,
        }}
        {...props}
      />
    </div>
  );
}

Calendar.displayName = "Calendar";

export { Calendar };