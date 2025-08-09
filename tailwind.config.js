/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Light Mode
        background: '#FFFFFF', // White background
        foreground: '#000000', // Black text
        text_background: "#181C14",
        red_foreground: "#E83A45",
        card: {
          DEFAULT: '#FFFFFF', // White card background
          foreground: '#000000', // Black text
        },
        popover: {
          DEFAULT: '#FFFFFF', // White popover background
          foreground: '#000000', // Black text
        },
        primary: {
          DEFAULT: '#E83A45', // Dumo red for primary buttons
          foreground: '#FFFFFF', // White text on primary buttons
        },
        secondary: {
          DEFAULT: '#F0F0F0', // Light gray for secondary elements
          foreground: '#000000', // Black text on secondary elements
        },
        muted: {
          DEFAULT: '#F5F5F5', // Very light gray for muted areas
          foreground: '#6E6E6E', // Dark gray for muted text
        },
        accent: {
          DEFAULT: '#E83A45', // Dumo red for accents
          foreground: '#FFFFFF', // White text on accent elements
        },
        destructive: {
          DEFAULT: '#E83A45', // Red for destructive actions
          foreground: '#FFFFFF', // White text on destructive elements
        },
        border: '#E2E2E2', // Light gray border
        input: '#F5F5F5', // Light gray input background
        ring: '#E83A45', // Dumo red ring

        // Dark Mode
        "dark-background": '#1E1E1E', // Dark background
        "dark-foreground": '#FFFFFF', // White text in dark mode
        "dark-card": {
          DEFAULT: '#2D2D2D', // Dark card background
          foreground: '#FFFFFF', // White text
        },
        "dark-popover": {
          DEFAULT: '#2D2D2D', // Dark popover background
          foreground: '#FFFFFF', // White text
        },
        "dark-primary": {
          DEFAULT: '#E83A45', // Dumo red for primary
          foreground: '#FFFFFF', // White text
        },
        "dark-secondary": {
          DEFAULT: '#3A3A3A', // Darker gray for secondary elements
          foreground: '#FFFFFF', // White text
        },
        "dark-muted": {
          DEFAULT: '#2A2A2A', // Dark gray for muted areas
          foreground: '#ACACAC', // Light gray for muted text
        },
        "dark-accent": {
          DEFAULT: '#E83A45', // Dumo red for accents
          foreground: '#FFFFFF', // White text
        },
        "dark-destructive": {
          DEFAULT: '#E83A45', // Red for destructive actions
          foreground: '#FFFFFF', // White text
        },
        "dark-border": '#3A3A3A', // Dark gray border
        "dark-input": '#2A2A2A', // Dark input field
        "dark-ring": '#E83A45', // Dumo red ring

        // Chart colors
        chart: {
          '1': '#E83A45', // Dumo red
          '2': '#FF525F', // Brighter red
          '3': '#B42A33', // Darker red
          '4': '#FF8A93', // Lighter pink-red
          '5': '#9A3E47', // Muted burgundy
        },
        
        // Sidebar (red-focused like in the image)
        sidebar: {
          DEFAULT: '#E83A45', // Dumo red sidebar background
          foreground: '#FFFFFF', // White text in sidebar
          primary: '#C82D37', // Slightly darker red for active elements
          'primary-foreground': '#FFFFFF', // White text
          accent: '#181C14', // Brighter red accent
          'accent-foreground': '#FFFFFF', // White text
          border: '#C82D37', // Slightly darker red for borders
          ring: '#E83A45', // Dumo red for focus rings
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};