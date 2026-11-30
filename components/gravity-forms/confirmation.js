import parse from 'html-react-parser';

import Button from '@components/button/button';

import styles from './confirmation.module.scss';

export default function Confirmation({
  content = null,
  resetForm = () => null,
}) {
  return (
    <div className={styles.confirmation}>
      <div className={styles.message}>{parse(content)}</div>
      <Button leftIcon="arrow-backward" onClick={resetForm} size="large">
        Back to the form
      </Button>
    </div>
  );
}
