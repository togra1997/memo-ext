import CreateNewFolderIcon from "@mui/icons-material/CreateNewFolder";
import { IconButton } from "@mui/material";
type Props = {
  handleGroupAdd: () => void;
};
const SaveButton = ({ handleGroupAdd }: Props) => {
  return (
    <>
      <div className="ml-auto">
        <IconButton onClick={handleGroupAdd} aria-label="グループを追加">
          <CreateNewFolderIcon></CreateNewFolderIcon>
        </IconButton>
      </div>
    </>
  );
};

export default SaveButton;
