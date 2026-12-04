import { Link } from "react-router";

function NotFound() {
    return (
        <div className="container text-center py-5 my-5">
            <h1 className="display-1 fw-bold text-secondary mb-0">404</h1>
            <p className="lead text-secondary mb-4">This page wandered off.</p>
            <Link className="btn-metal-dark" to="/">Back to home</Link>
        </div>
    );
}
export default NotFound;