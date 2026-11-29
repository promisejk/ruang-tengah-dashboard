import PageHeader from "../components/PageHeader.jsx";

export default function YouTube({ page }) {
  return <PageHeader icon={page.icon} title={page.label} subtitle={page.subtitle} />;
}
