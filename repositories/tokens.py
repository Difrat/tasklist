from datetime import datetime, timezone
from sqlalchemy.orm import Session
import models




class TokenRepository:

    def __init__(self, db: Session):
        self.db = db

    def is_revoked(self, jti: str) -> bool:
        
        token = (self.db.query(models.RevokedToken)
                .filter(models.RevokedToken.jti == jti)
                .first()
        )

        return token is not None

    def add(self, jti: str, expires_at: datetime) -> None:
        if not self.is_revoked(jti):
            token = models.RevokedToken(jti=jti, expires_at=expires_at)
            self.db.add(token)
            self.db.commit()

    def cleanup_expired(self) -> None:
        (self.db.query(models.RevokedToken)
        .filter(models.RevokedToken.expires_at < datetime.now(timezone.utc))
        .delete()
        )
        self.db.commit()
        

