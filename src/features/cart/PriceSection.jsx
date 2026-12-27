import { Close } from "@mui/icons-material";
import { FaDollarSign } from "react-icons/fa6";
import { formatMoney } from "../../utils/money";
import { catalogMoney } from "../products/catalog-copy";

function PriceSection({ quantity, price, netUnitPrice, discount, locale }) {
  const persian = locale === "fa";
  const money = (value) => persian ? catalogMoney(value, locale) : formatMoney(value);
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-0.5 text-lg font-bold 450:text-xl sm:text-2xl">
        {!persian && <FaDollarSign className="text-green-400" />}
        <div className="flex gap-1.5 pb-px">
          {money(netUnitPrice)}
          <div>
            <Close /> {quantity.toLocaleString(locale)}
          </div>
        </div>
      </div>
      {discount > 0 && (
        <span className="text-sm text-gray-400 line-through">
          {money(price)}
        </span>
      )}
    </div>
  );
}
export default PriceSection;
