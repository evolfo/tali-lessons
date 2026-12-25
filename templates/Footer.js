import React from 'react'
import SvgIcon from "../components/SvgIcon";
import Link from 'next/link';

const Footer = () => {
  return (
    <footer id="footer" className="ui center aligned inverted segment">
      <div className="footer-columns">
        <div className="footer-column">
          <p className="footer-heading">Lessons</p>
          <Link href="/lessons/beginner-recorder-lessons">Beginner</Link>
          <Link href="/lessons/adult-recorder-lessons">Adults</Link>
          <Link href="/lessons/advanced-recorder-lessons">Advanced</Link>
          <Link href="/lessons/baroque-recorder-lessons">Baroque</Link>
          <Link href="/lessons/kids-recorder-lessons">Kids</Link>
        </div>
        <div className="footer-column">
          <p className="footer-heading">Resources</p>
          <Link href="/tutorials">Tutorials</Link>
          <Link href="/blog">Blog</Link>
          <Link href="/faq">FAQ</Link>
          <Link href="/recorder-fingering-chart">Fingering Chart</Link>
          <Link href="/glossary">Glossary</Link>
          <Link href="/about">About</Link>
        </div>
        <div className="footer-column">
          <p className="footer-heading">Book</p>
          <Link href="/book-bundle">Lessons & Sheet Music</Link>
          <Link href="/contact">Contact</Link>
        </div>
        <div className="footer-column">
          <p className="footer-heading">Connect</p>
          <div role="list" className="ui horizontal list social-icons">
            <div role="listitem" className="item">
              <a aria-label="Facebook" href="https://www.facebook.com/talirubinsteinrecorder/" target="_blank" rel="noopener noreferrer">
                <SvgIcon circular name="facebook" />
              </a>
            </div>
            <div role="listitem" className="item">
              <a aria-label="Instagram" href="https://www.instagram.com/talirubinstein/" target="_blank" rel="noopener noreferrer">
                <SvgIcon circular name="instagram" />
              </a>
            </div>
            <div role="listitem" className="item">
              <a aria-label="YouTube" href="https://www.youtube.com/@talirecorder" target="_blank" rel="noopener noreferrer">
                <SvgIcon circular name="youtube" />
              </a>
            </div>
            <div role="listitem" className="item">
              <a aria-label="Twitter" href="https://twitter.com/TaliRubinstein" target="_blank" rel="noopener noreferrer">
                <SvgIcon circular name="twitter" />
              </a>
            </div>
            <div role="listitem" className="item">
              <a aria-label="Website" href="https://talirecorderlessons.com" target="_blank" rel="noopener noreferrer">
                <SvgIcon circular name="globe" />
              </a>
            </div>
          </div>
        </div>
      </div>
      <p className="footer-copyright">© {new Date().getFullYear()} Tali Rubinstein</p>
    </footer>
  );
}

export default Footer
