import { footer, navigation } from '../../content/site'
import { Container } from '../ui/Container'
import { Wordmark } from './Wordmark'

export function Footer() {
  return (
    <footer className="relative">
      <Container>
        <div className="rule-gold" />
        <div className="flex flex-col gap-8 py-12 md:flex-row md:items-center md:justify-between">
          <div>
            <Wordmark />
            <p className="mt-3 text-mist">{footer.note}</p>
          </div>
          <nav aria-label="Footer">
            <ul className="-mx-3 flex flex-wrap">
              {navigation.map(({ id, label }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="block rounded-full px-3 py-2.5 text-mist transition-colors duration-300 hover:text-gold-200"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </Container>
    </footer>
  )
}
