import { memo } from "react";

const Loader=()=>{
    return (
        <div id="global-loader">
            <img src={new URL('../../assets/images/loader.svg', import.meta.url).href} />
        </div>
    )
}

export default memo(Loader);
