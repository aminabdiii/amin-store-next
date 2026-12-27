import { catalogPath } from "../routing/paths";
import { Breadcrumbs } from "@mui/material";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import Link from "next/link";

function BreadCrumbs({ title, category, locale = "en" }) {
  const breadCrumbsElements = [
    <Link key="1" href={locale === "fa" ? catalogPath(locale) : "/"} className="underline-offset-2 hover:underline">
      {locale === "fa" ? "محصولات" : "home"}
    </Link>,
    <Link
      key="2"
      href={catalogPath(locale, category?.slug ?? category)}
      className="underline-offset-2 hover:underline"
    >
      {category?.title ?? category}
    </Link>,
    title && <span key="3">{title}</span>,
  ];
  return (
    <Breadcrumbs
      className="!font-montserrat !text-xs !font-medium capitalize 360:!text-sm vxs:!text-base xs:!text-lg"
      separator={
        <NavigateNextIcon fontSize="medium" className="!text-violet-500" />
      }
      aria-label={locale === "fa" ? "مسیر صفحه" : "breadcrumb"}
    >
      {breadCrumbsElements}
    </Breadcrumbs>
  );
}

export default BreadCrumbs;
