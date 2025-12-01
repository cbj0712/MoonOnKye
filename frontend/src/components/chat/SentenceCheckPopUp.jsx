import styles from '../../Chat.module.css';

export default function SentenceCheckPopUp({sentenceCheckResult, setUserInputMessage, setIsSentenceCheck}) {
    const wrapWithSpan = (sentence, positions) => {
        if (!sentence) 
            return '';

        let rawPositions = [];

        if (Array.isArray(positions)) {
            rawPositions = positions;
        } else if (typeof positions === 'string') {
            const trimmed = positions.trim();
            if (!trimmed) 
                return sentence;

            try {
                const parsed = JSON.parse(trimmed);
                if (Array.isArray(parsed)) {
                    if (parsed.length === 2 && typeof parsed[0] === 'number') {
                        rawPositions = [parsed];
                    } else {
                        rawPositions = parsed;
                    }
                } else {
                    return sentence;
                }
            } catch (e) {
                console.error('positions JSON parse 실패:', positions, e);
                return sentence;
            }
        } else {
            return sentence;
        }

        const ranges = rawPositions
            .map((p) => {
                if (!p) 
                    return null;

                if (typeof p === 'string') {
                    const trimmed = p.trim();
                    if (!trimmed) 
                        return null;
                    try {
                        p = JSON.parse(trimmed);
                    } catch (e) {
                        return null;
                    }
                }

                if (!Array.isArray(p) || p.length !== 2) 
                    return null;

                const [s, e] = p.map(Number);
                if (Number.isNaN(s) || Number.isNaN(e)) 
                    return null;

                return [s, e];
            })
            .filter(Boolean)
            .sort((a, b) => a[0] - b[0]);

        if (ranges.length === 0) 
            return sentence;

        let sentenceIndex = 0;
        let result = '';

        ranges.forEach(([start, end]) => {

            if (sentenceIndex < start)
                result += sentence.slice(sentenceIndex, start);

            result += `<span>${sentence.slice(start, end)}</span>`;
            sentenceIndex = end;
        });

        if (sentenceIndex < sentence.length) {
            result += sentence.slice(sentenceIndex);
        }

        return result;
    };


    return (
        <div className={styles.sentenceCheckArea}>
            <p className={styles.sentenceCheckTitle}> 맞춤법 검사 결과</p>
            <p 
                className={styles.sentenceCheckOriginal} 
                dangerouslySetInnerHTML={{
                    __html:wrapWithSpan(sentenceCheckResult.sentence, sentenceCheckResult.position)
                }} />
            <p className={styles.sentenceCheckResult}> 변경: {sentenceCheckResult.sentence} </p>
            <div>
                <button 
                    type='button' 
                    onClick={() => {
                        setUserInputMessage(sentenceCheckResult.sentence);
                        setIsSentenceCheck(false);
                    }}> 
                    변경 
                </button>
                <button 
                    type='button' 
                    onClick={() => setIsSentenceCheck(false)}
                    > 
                    무시 
                </button>
            </div>
        </div>
    );
}