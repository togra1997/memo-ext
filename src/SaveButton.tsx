type Props = {
  handleContentAdd: () => void;
};
const SaveButton = ({ handleContentAdd }: Props) => {
  return (
    <>
      <div className="margin-left: auto;">
        <button onClick={handleContentAdd}>+</button>
      </div>
    </>
  );
};

export default SaveButton;
