import Link from "next/link";
import "bootstrap/dist/css/bootstrap.min.css";

const demos = [
  {
    href: "/email-password",
    title: "Email Login",
    description: "Login with email",
  },
  {
    href: "/google-login",
    title: "Google Login",
    description: "Login via Google",
  },
];

export default function Home() {
  return (
    <div className="bg-warning-subtle text-dark min-vh-100 d-flex flex-column justify-content-center align-items-center">
      <h1 className="text-dark">Kuholifier Login</h1>

      <div className="row justify-content-center w-100">
        {demos.map((demo) => (
          <div className="col-md-4 mb-4" key={demo.href}>
            <Link href={demo.href} className="text-decoration-none">
            <div className="card bg-dark text-light h-100">
              <div className="card-body">
                <h5 className="card-title">{demo.title}</h5>
                <p className="card-text">{demo.description}</p>
              </div>
            </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}