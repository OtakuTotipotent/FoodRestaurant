const PizzaIllustration = () => {
  return (
    <svg
      viewBox="0 0 480 440"
      role="img"
      aria-label="Illustration of a freshly baked pizza"
      className="relative z-10 h-full w-full max-w-107.5 drop-shadow-sm"
    >
      <rect
        x="42"
        y="52"
        width="396"
        height="340"
        rx="24"
        fill="#674914"
        transform="rotate(-3 240 220)"
      />
      <rect
        x="57"
        y="67"
        width="366"
        height="310"
        rx="18"
        fill="#8C631C"
        transform="rotate(-3 240 220)"
      />
      <circle cx="240" cy="220" r="158" fill="#C96C24" />
      <circle cx="240" cy="220" r="145" fill="#EFAE48" />
      <circle cx="240" cy="220" r="131" fill="#FFE98E" />

      <g fill="#E45C32">
        <path d="M143 126c12-17 26-16 34 2l-7 34-31-5z" />
        <path d="M235 105c13-17 27-13 31 6l-12 30-29-10z" />
        <path d="M320 145c16-12 29-5 27 14l-20 25-25-19z" />
        <path d="M119 229c13-17 27-13 31 6l-12 30-29-10z" />
        <path d="M218 205c15-16 28-9 28 10l-18 26-26-16z" />
        <path d="M320 244c15-15 28-8 27 11l-19 25-25-17z" />
        <path d="M165 307c13-17 27-13 31 6l-12 30-29-10z" />
        <path d="M267 310c15-15 28-8 27 11l-19 25-25-17z" />
      </g>

      <g fill="#79A33E">
        <path d="M184 145c-29-19-42 5-24 24 12 10 27 1 24-24z" />
        <path d="M277 150c-5-30 20-37 29-13 5 15-8 26-29 13z" />
        <path d="M163 218c-26-18-42 4-24 23 12 11 27 2 24-23z" />
        <path d="M268 224c-7-29 18-38 29-15 7 15-5 27-29 15z" />
        <path d="M216 278c-28-18-42 5-22 23 12 10 27 0 22-23z" />
        <path d="M333 298c-7-27 17-37 28-15 7 15-5 27-28 15z" />
      </g>
      <g fill="#FFF4C2" opacity=".9">
        <circle cx="201" cy="183" r="6" />
        <circle cx="294" cy="190" r="5" />
        <circle cx="189" cy="264" r="5" />
        <circle cx="285" cy="278" r="6" />
        <circle cx="350" cy="208" r="4" />
        <circle cx="130" cy="183" r="4" />
      </g>
    </svg>
  );
};

export default PizzaIllustration;
