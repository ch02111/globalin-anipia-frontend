import { FaStar } from "react-icons/fa";

const StarRating = ({ rating, setRating, readonly = false }: { rating: number, setRating?: (r: number) => void, readonly?: boolean }) => {
    return (
        <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
                <FaStar
                    key={star}
                    size={readonly ? 16 : 24}
                    className={`transition-colors ${readonly ? '' : 'cursor-pointer'}`}
                    color={star <= rating ? "#FFD230" : "#E5E7EB"}
                    onClick={() => !readonly && setRating && setRating(star)}
                />
            ))}
        </div>
    );
};
export default StarRating;