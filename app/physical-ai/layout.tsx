import "./physical.css";
export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className="wrap unified pa">{children}</div>;
}
