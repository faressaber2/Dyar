export default function Toast({ text, show }: { text: string; show: boolean }) {
  return <div className={'toast' + (show ? ' show' : '')} id="toast-el">{text}</div>;
}
