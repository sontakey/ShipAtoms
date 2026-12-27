export function AccountPage({
  image,
  children,
}: {
  image: string;
  children: React.ReactNode;
}) {
  return (
    <section className="wrap nl-page">
      <div>
        <small>ShipAtoms / Field Notes</small>
        {children}
      </div>
      <img
        className="nl-account"
        width="600"
        height="650"
        alt=""
        src={"/images/newsletter/" + image}
      />
    </section>
  );
}
