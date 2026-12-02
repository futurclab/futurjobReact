import { useParams } from "react-router-dom";

function EntityDetail() {
  const { entidad, id } = useParams();
  return <h1>Detalle de {entidad} con id {id}</h1>;
}

export default EntityDetail;