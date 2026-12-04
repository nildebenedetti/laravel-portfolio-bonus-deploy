function Footer() {
    return (
        <footer className="site-footer py-4 mt-auto">
            <div className="container d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 text-center text-sm-start text-secondary small">
                <span>&copy; {new Date().getFullYear()} All rights reserved.</span>
                <span>Thanks for visiting my portfolio.</span>
            </div>
        </footer>
    );
}

export default Footer;
