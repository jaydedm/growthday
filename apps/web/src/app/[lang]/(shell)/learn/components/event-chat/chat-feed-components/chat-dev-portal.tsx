import ReactDOM from 'react-dom';

const ChatDevPortal = ({ children }: { children: React.ReactNode }) => {
  const mountNode = document.getElementById('chat-dev-tools');
  if (!mountNode) return null;
  return ReactDOM.createPortal(children, mountNode);
};

export {
  ChatDevPortal
}