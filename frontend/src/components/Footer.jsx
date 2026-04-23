import BrandMark from "./BrandMark";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__top">
          <div className="footer__brand">
            <BrandMark />
            <span className="footer__brand-copy">
              <span className="footer__brand-title">Booking System</span>
              <span className="footer__brand-subtitle">Secure resource booking</span>
            </span>
          </div>
        </div>

        <div className="footer__divider">© {currentYear} Final Project Full Stack Integration.</div>
      </div>
    </footer>
  );
}
