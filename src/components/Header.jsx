export default function Header({ children, as: Heading = 'h1' }) {
  return <Heading className="section-title">{children}</Heading>;
}
