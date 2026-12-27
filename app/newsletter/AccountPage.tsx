import { Scene } from "@/components/Scene";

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
      <Scene
        eager
        variant="frame"
        art={
          image === "modal.webp"
            ? "field-modal"
            : image === "feature-blog.webp"
              ? "field-blog"
              : "field-hero"
        }
      />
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
