import { Composition } from "remotion";
import { content, schema } from "./content";
import { Infographic, durationFor } from "./Infographic";

export const Root = () => (
  <Composition
    id="Intune015"
    component={Infographic}
    schema={schema}
    defaultProps={content}
    calculateMetadata={({ props }) => ({ durationInFrames: durationFor(props.items.length) })}
    fps={30}
    width={1080}
    height={1350}
  />
);
