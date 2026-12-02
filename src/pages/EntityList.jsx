import { useParams } from "react-router-dom";

function EntityList() {
  const { entidad} = useParams();
  return <h1>Lista de {entidad}</h1>;
}

export default EntityList;